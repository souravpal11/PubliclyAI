import React, { Component } from "react";
import NewsCard from "./NewsCard";
import Spinner from "./Spinner";
import InfiniteScroll from "react-infinite-scroll-component";

export class NewsComp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      articles: [],
      loading: true,
      nextPage: null,
      totalResults: 0,
      aiLoading: false,
      aiReasons: {},
      aiActive: false,
      aiError: "",
    };
  }

  hasProfile = () => {
    const p = this.props.profile || {};
    return Boolean((p.interests || []).length || (p.topics || "").trim());
  };

  personalizeArticles = async (articles) => {
    if (!articles.length || !this.hasProfile()) {
      this.setState({ aiLoading: false, aiActive: false, aiReasons: {}, aiError: "" });
      return;
    }
    this.setState({ aiLoading: true, aiError: "" });
    try {
      const response = await fetch("/api/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: this.props.profile,
          articles: articles.slice(0, 20).map((article) => ({
            title: article.title,
            description: article.description,
            category: article.category,
            source: article.source_name,
            publishedAt: article.pubDate,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gemini personalization failed.");
      const ranked = (data.recommendations || [])
        .filter((item) => Number.isInteger(item.index) && item.index >= 0 && item.index < articles.length);
      if (ranked.length) {
        const rankedArticles = ranked.map((item) => articles[item.index]);
        const remaining = articles.filter((article) => !rankedArticles.includes(article));
        const reasons = {};
        ranked.forEach((item) => {
          const article = articles[item.index];
          reasons[article.article_id || article.link || article.title] = item.reason || "Matches your interests.";
        });
        this.setState({
          articles: [...rankedArticles, ...remaining],
          aiReasons: reasons,
          aiActive: true,
          aiLoading: false,
          aiError: "",
        });
      } else {
        throw new Error("Gemini returned no usable recommendations.");
      }
    } catch (error) {
      console.error("Personalization error:", error);
      this.setState({
        aiLoading: false,
        aiActive: false,
        aiError: error.message || "Could not personalize this feed.",
      });
    }
  };

  fetchNews = async () => {
    try {
      this.setState({ loading: true, aiActive: false, aiReasons: {}, aiError: "" });
      let url = `https://newsdata.io/api/1/latest?apikey=${this.props.apiKey}&country=${this.props.country}&category=${this.props.category}&language=${this.props.language}&image=1&removeduplicate=1&size=9`;
      if (this.props.search && this.props.search.trim() !== "") {
        url += `&q=${encodeURIComponent(this.props.search)}`;
      }
      const response = await fetch(url);
      const parsedData = await response.json();
      if (!response.ok || parsedData.status === "error") {
        throw new Error(parsedData.results?.message || parsedData.message || "News service request failed.");
      }
      const articles = parsedData.results || [];
      this.setState({
        articles,
        nextPage: parsedData.nextPage || null,
        totalResults: parsedData.totalResults || 0,
        loading: false,
      });
      if (this.hasProfile()) await this.personalizeArticles(articles);
    } catch (error) {
      console.error(error);
      this.setState({ loading: false, aiError: error.message || "Unable to load news." });
    }
  };

  componentDidMount() {
    this.fetchNews();
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.category !== this.props.category ||
      prevProps.country !== this.props.country ||
      prevProps.language !== this.props.language ||
      prevProps.search !== this.props.search
    ) {
      this.fetchNews();
      return;
    }
    if (JSON.stringify(prevProps.profile) !== JSON.stringify(this.props.profile)) {
      this.personalizeArticles(this.state.articles);
    }
  }

  fetchMoreData = async () => {
    if (!this.state.nextPage) return;
    try {
      let url = `https://newsdata.io/api/1/latest?apikey=${this.props.apiKey}&country=${this.props.country}&category=${this.props.category}&language=${this.props.language}&image=1&removeduplicate=1&size=9&page=${this.state.nextPage}`;
      if (this.props.search && this.props.search.trim() !== "") {
        url += `&q=${encodeURIComponent(this.props.search)}`;
      }
      const response = await fetch(url);
      const parsedData = await response.json();
      const combined = [...this.state.articles, ...(parsedData.results || [])];
      this.setState({
        articles: combined,
        nextPage: parsedData.nextPage || null,
        totalResults: parsedData.totalResults || this.state.totalResults,
      });
      if (this.hasProfile()) await this.personalizeArticles(combined);
    } catch (error) {
      console.error(error);
    }
  };

  render() {
    const { articles, loading, nextPage, aiLoading, aiActive, aiError, aiReasons } = this.state;
    return (
      <>
        <div className="d-flex justify-content-center align-items-center flex-wrap gap-2 my-4">
          <i className="fa-regular fa-newspaper fs-2 text-secondary"></i>
          <h2 className="fw-bold mb-0">
            {this.props.category.charAt(0).toUpperCase() + this.props.category.slice(1)} Headlines
          </h2>
        </div>
        {this.hasProfile() && (
          <div className="container mb-3">
            <div className="d-flex align-items-center justify-content-center gap-2 small">
              {aiLoading ? (
                <><span className="spinner-border spinner-border-sm text-primary" role="status"></span><span className="text-muted">Gemini is matching stories to your interests…</span></>
              ) : aiActive ? (
                <span className="badge rounded-pill text-bg-primary"><i className="fa-solid fa-wand-magic-sparkles me-1"></i> Personalized by Gemini AI</span>
              ) : aiError ? (
                <span className="text-muted">AI ranking unavailable — showing the latest news instead.</span>
              ) : null}
            </div>
          </div>
        )}
        {loading && articles.length === 0 ? (
          <div className="d-flex justify-content-center my-5"><Spinner /></div>
        ) : (
          <InfiniteScroll
            dataLength={articles.length}
            next={this.fetchMoreData}
            hasMore={!!nextPage}
            loader={<div className="d-flex justify-content-center my-4"><Spinner /></div>}
            endMessage={<h5 className="text-center my-4 text-secondary">You've reached the end.</h5>}
          >
            <div className="container">
              <div className="row g-4 justify-content-center">
                {articles.length === 0 ? (
                  <h3 className="text-center mt-5">No News Found</h3>
                ) : articles.map((element) => {
                  const key = element.article_id || element.link || element.title;
                  return (
                    <div className="col-11 col-sm-6 col-md-4 col-lg-4 d-flex justify-content-center" key={key}>
                      <NewsCard
                        title={element.title}
                        description={element.description}
                        imageUrl={element.image_url}
                        newsUrl={element.link}
                        source={element.source_name}
                        date={element.pubDate}
                        author={element.creator}
                        aiReason={aiReasons[key]}
                        aiActive={aiActive}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </InfiniteScroll>
        )}
      </>
    );
  }
}

export default NewsComp;
