// src/public/scripts/dashboard.js

document.addEventListener("DOMContentLoaded", async () => {
  console.log("📊 Dashboard loaded");

  // Fake demo data (will be replaced by backend API later)
  const essayCounts = {
    my: 12,
    shared: 5,
    public: 47
  };

  const activities = [
    "You reviewed \"Climate Change Essay\"",
    "New public essay added by Lensa",
    "You edited \"AI in Education\"",
    "Shared \"Gender Equality Essay\" with 3 users"
  ];

  // Update counts
  document.getElementById("my-essays-count").textContent = essayCounts.my;
  document.getElementById("shared-essays-count").textContent = essayCounts.shared;
  document.getElementById("public-essays-count").textContent = essayCounts.public;

  // Render activities
  const activityBox = document.getElementById("recent-activities");
  activityBox.innerHTML = ""; // clear loading text

  activities.forEach(activity => {
    const p = document.createElement("p");
    p.textContent = "• " + activity;
    activityBox.appendChild(p);
  });
});
