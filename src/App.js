import React, { Component } from "react";
import Navbar from "./Components/Navbar";
import NewsComp from "./Components/NewsComp";
import Footer from "./Components/Footer";
import About from "./Components/About";
import ProfilePreferences from "./Components/ProfilePreferences";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const DEFAULT_PROFILE = { name: "", interests: ["technology", "business"], topics: "", readingStyle: "balanced" };

function loadProfile() {
  try {
    const saved = localStorage.getItem("publicly-user-profile");
    return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export class App extends Component {
  apiKey = process.env.REACT_APP_PUBLICLY_API_KEY;
  state = {
    category: "top",
    search: "",
    searchQuery: "",
    country: "in",
    language: "en",
    profile: loadProfile(),
  };

  setSearch = (text) => this.setState({ search: text });
  searchNews = () => this.setState({ searchQuery: this.state.search });
  changeCategory = (cat) => this.setState({ category: cat });
  changeLanguage = (lang) => this.setState({ language: lang });
  changeCountry = (country) => this.setState({ country });

  saveProfile = (profile) => {
    const cleanProfile = {
      name: (profile.name || "").trim().slice(0, 60),
      interests: Array.isArray(profile.interests) ? profile.interests.slice(0, 12) : [],
      topics: (profile.topics || "").slice(0, 500),
      readingStyle: profile.readingStyle || "balanced",
    };
    localStorage.setItem("publicly-user-profile", JSON.stringify(cleanProfile));
    this.setState({ profile: cleanProfile });
  };

  render() {
    return (
      <BrowserRouter>
        <Navbar
          category={this.state.category}
          changeCategory={this.changeCategory}
          language={this.state.language}
          changeLanguage={this.changeLanguage}
          country={this.state.country}
          changeCountry={this.changeCountry}
          search={this.state.search}
          setSearch={this.setSearch}
          searchNews={this.searchNews}
        />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <ProfilePreferences profile={this.state.profile} onSave={this.saveProfile} />
                <NewsComp
                  category={this.state.category}
                  search={this.state.searchQuery}
                  language={this.state.language}
                  country={this.state.country}
                  apiKey={this.apiKey}
                  profile={this.state.profile}
                />
              </>
            }
          />
          <Route path="/about" element={<About />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    );
  }
}

export default App;
