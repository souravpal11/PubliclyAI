import React, { useState } from "react";

const INTEREST_OPTIONS = [
  "Technology", "Artificial Intelligence", "Business", "Startups", "Science",
  "Education", "Politics", "World News", "Sports", "Health", "Environment",
  "Entertainment", "Finance", "Cybersecurity", "Space", "Gaming"
];

export default function ProfilePreferences({ profile, onSave }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(profile.name || "");
  const [interests, setInterests] = useState(profile.interests || []);
  const [topics, setTopics] = useState(profile.topics || "");
  const [readingStyle, setReadingStyle] = useState(profile.readingStyle || "balanced");
  const [saved, setSaved] = useState(false);

  const toggleInterest = (interest) => {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest]
    );
    setSaved(false);
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({ name, interests, topics, readingStyle });
    setSaved(true);
    setOpen(false);
  };

  return (
    <section className="container my-4">
      <div className="card border-0 shadow-sm publicly-profile-card">
        <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge rounded-pill text-bg-primary">GEMINI AI</span>
              <span className="text-muted small">Personalized for you</span>
            </div>
            <h5 className="mb-1 fw-bold">
              {profile.name ? `Hello, ${profile.name}` : "Make your news feed yours"}
            </h5>
            <p className="text-muted mb-0 small">
              {profile.interests?.length
                ? `Following: ${profile.interests.slice(0, 5).join(", ")}${profile.interests.length > 5 ? "…" : ""}`
                : "Choose your interests to get AI-ranked news recommendations."}
            </p>
          </div>
          <button className="btn btn-dark rounded-pill px-4" onClick={() => setOpen(!open)}>
            <i className="fa-solid fa-sliders me-2"></i>
            {open ? "Close preferences" : "Personalize my feed"}
          </button>
        </div>
        {open && (
          <div className="card-body border-top">
            <form onSubmit={submit}>
              <div className="row g-3">
                <div className="col-md-5">
                  <label className="form-label fw-semibold" htmlFor="profileName">Your name (optional)</label>
                  <input id="profileName" className="form-control" maxLength="60" value={name}
                    onChange={(e) => setName(e.target.value)} placeholder="How should we address you?" />
                </div>
                <div className="col-md-7">
                  <label className="form-label fw-semibold" htmlFor="readingStyle">Reading preference</label>
                  <select id="readingStyle" className="form-select" value={readingStyle}
                    onChange={(e) => setReadingStyle(e.target.value)}>
                    <option value="balanced">Balanced mix</option>
                    <option value="quick">Quick updates and concise stories</option>
                    <option value="deep">In-depth analysis and explainers</option>
                    <option value="beginner">Beginner-friendly explanations</option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <label className="form-label fw-semibold">Choose your interests</label>
                <div className="d-flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((interest) => (
                    <button type="button" key={interest}
                      className={`btn btn-sm rounded-pill ${interests.includes(interest) ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => toggleInterest(interest)} aria-pressed={interests.includes(interest)}>
                      {interests.includes(interest) && <i className="fa-solid fa-check me-1"></i>}
                      {interest}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3">
                <label className="form-label fw-semibold" htmlFor="extraTopics">Specific topics or keywords (optional)</label>
                <textarea id="extraTopics" className="form-control" rows="2" maxLength="500"
                  value={topics} onChange={(e) => setTopics(e.target.value)}
                  placeholder="E.g. Indian startups, electric vehicles, cricket analytics..." />
              </div>
              <div className="d-flex flex-wrap align-items-center gap-3 mt-3">
                <button type="submit" className="btn btn-primary rounded-pill px-4">Save my profile</button>
                <span className="small text-muted">Your preferences are saved in this browser.</span>
                {saved && <span className="small text-success">Saved successfully.</span>}
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
