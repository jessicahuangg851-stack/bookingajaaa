/* =====================================================
   BookingAja - Manajemen sesi login (localStorage demo)
   - Menyembunyikan tombol "Login" di header jika sudah login
   - Menampilkan chip user + tombol Keluar di semua halaman
   - Admin & Pemilik Web bisa membuka semua dashboard
   ===================================================== */

(function () {
  "use strict";

  function readJSON(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function getSession() {
    var admin = readJSON("currentAdmin", null);
    if (admin && admin.email) {
      return { role: "admin", nama: admin.nama || "Admin", email: admin.email };
    }
    var owner = readJSON("currentOwner", null);
    if (owner) {
      return { role: "owner", nama: owner.nama || "Pemilik Web", email: "" };
    }
    var user = readJSON("currentUser", null);
    if (user && user.email) {
      return { role: "tamu", nama: user.nama || "Tamu", email: user.email };
    }
    return null;
  }

  function isProtectedPage() {
    var page = window.location.pathname.split("/").pop().toLowerCase();
    return (
      page === "profile.html" || page === "admin.html" || page === "owner.html"
    );
  }

  function logout() {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentAdmin");
    localStorage.removeItem("currentOwner");
  }

  function createChip(session) {
    var headerActions = document.querySelector(".header-actions");
    if (!headerActions || document.getElementById("sessionChip")) return;

    var roleLabel = { admin: "Admin", owner: "Pemilik Web", tamu: "Tamu" }[
      session.role
    ];

    var chip = document.createElement("span");
    chip.id = "sessionChip";
    chip.className = "session-chip";
    chip.textContent = roleLabel + " · " + session.nama;

    headerActions.insertBefore(chip, headerActions.firstChild);
  }

  function replaceLoginLink(session) {
    document
      .querySelectorAll('.header-actions a[href="login.html"]')
      .forEach(function (link) {
        if (
          link.id === "adminLogoutButton" ||
          link.id === "ownerLogoutButton"
        ) {
          return; // dikelola initLogout() di features.js
        }
        if (link.textContent.trim().toLowerCase() !== "login") {
          return;
        }
        var logoutLink = document.createElement("a");
        logoutLink.href = "login.html";
        logoutLink.className =
          link.className.replace(/btn-outline|btn-primary/g, "").trim() +
          " btn-ghost";
        logoutLink.textContent = "Keluar";
        logoutLink.setAttribute("aria-label", "Keluar dari akun");
        logoutLink.addEventListener("click", function (event) {
          event.preventDefault();
          logout();
          window.location.href = "login.html";
        });
        link.replaceWith(logoutLink);
      });
  }

  function addDashboardLinks(session) {
    var headerActions = document.querySelector(".header-actions");
    if (!headerActions) return;

    // Admin & pemilik web: semua dashboard bisa dibuka
    if (session.role === "admin" || session.role === "owner") {
      if (!headerActions.querySelector("a[data-dash-admin]")) {
        var adminLink = document.createElement("a");
        adminLink.href = "admin.html";
        adminLink.setAttribute("data-dash-admin", "1");
        adminLink.className = "btn btn-outline btn-sm";
        adminLink.textContent = "Dashboard Admin";
        headerActions.insertBefore(adminLink, headerActions.firstChild);
      }
      if (!headerActions.querySelector("a[data-dash-owner]")) {
        var ownerLink = document.createElement("a");
        ownerLink.href = "owner.html";
        ownerLink.setAttribute("data-dash-owner", "1");
        ownerLink.className = "btn btn-outline btn-sm";
        ownerLink.textContent = "Pemilik Web";
        headerActions.insertBefore(ownerLink, headerActions.firstChild);
      }
    }
  }

  function guardPage(session) {
    if (!isProtectedPage()) return;
    if (session) return;

    // Belum login: arahkan ke halaman login
    window.location.href = "login.html";
  }

  function init() {
    var session = getSession();

    if (session) {
      // Sudah login: jangan tampilkan tombol login lagi di mana pun
      replaceLoginLink(session);
      createChip(session);
      addDashboardLinks(session);
    }
    guardPage(session);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
