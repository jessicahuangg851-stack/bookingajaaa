/* =====================================================
   BookingAja - Fitur FR-06 s.d. FR-16
   Semua data disimpan di localStorage (demo statis).
   ===================================================== */

(function () {
  "use strict";

  /* ---------- Utilitas penyimpanan ---------- */
  function readJSON(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      alert("Penyimpanan browser tidak tersedia.");
      return false;
    }
  }
  function escapeHTML(text) {
    return String(text == null ? "" : text).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }
  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36).toUpperCase();
  }
  function nowISO() {
    return new Date().toISOString();
  }
  function formatRp(value) {
    return "Rp " + Math.round(Number(value) || 0).toLocaleString("id-ID");
  }
  function formatTanggal(iso) {
    if (!iso) return "-";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /* ---------- Aktivitas admin (FR-14, FR-15) ---------- */
  function logAdminActivity(description) {
    var logs = readJSON("adminActivities", []);
    logs.unshift({ id: uid("ACT"), description: description, at: nowISO() });
    if (logs.length > 100) logs = logs.slice(0, 100);
    writeJSON("adminActivities", logs);
    var current = readJSON("currentAdmin", null);
    if (current) {
      var admins = readJSON("adminAccounts", []);
      var admin = admins.find(function (a) {
        return a.id === current.id;
      });
      if (admin) {
        admin.activityCount = (admin.activityCount || 0) + 1;
        admin.lastActiveAt = nowISO();
        writeJSON("adminAccounts", admins);
      }
    }
  }

  /* ---------- Data akomodasi bawaan ---------- */
  var DEFAULT_ACCOMMODATIONS = [
    {
      id: "AKM-001",
      nama: "Villa Ayana Bali",
      lokasi: "Jimbaran, Bali",
      jenis: "villa",
      harga: 3500000,
      fasilitas: "Kolam renang, spa, pantai pribadi",
      promo: "",
    },
    {
      id: "AKM-002",
      nama: "Grand Mercure Jakarta",
      lokasi: "Menteng, Jakarta",
      jenis: "hotel",
      harga: 1800000,
      fasilitas: "Kolam renang, gym, restoran",
      promo: "",
    },
    {
      id: "AKM-003",
      nama: "The Ritz-Carlton Bali",
      lokasi: "Nusa Dua, Bali",
      jenis: "hotel",
      harga: 5200000,
      fasilitas: "Kolam renang, spa, pantai pribadi",
      promo: "",
    },
    {
      id: "AKM-004",
      nama: "Hotel Indonesia Kempinski",
      lokasi: "Bundaran HI, Jakarta",
      jenis: "hotel",
      harga: 4100000,
      fasilitas: "Kolam renang, spa, restoran",
      promo: "",
    },
    {
      id: "AKM-005",
      nama: "Amanjiwo Borobudur",
      lokasi: "Magelang, Jawa Tengah",
      jenis: "villa",
      harga: 8500000,
      fasilitas: "Kolam renang, spa, pemandangan candi",
      promo: "",
    },
    {
      id: "AKM-006",
      nama: "Plataran Komodo",
      lokasi: "Labuan Bajo, NTT",
      jenis: "villa",
      harga: 4700000,
      fasilitas: "Kolam renang, snorkeling, restoran",
      promo: "",
    },
    {
      id: "AKM-007",
      nama: "Alila Villas Uluwatu",
      lokasi: "Uluwatu, Bali",
      jenis: "villa",
      harga: 6200000,
      fasilitas: "Kolam renang, spa, tebing laut",
      promo: "",
    },
    {
      id: "AKM-008",
      nama: "Hotel Tugu Malang",
      lokasi: "Malang, Jawa Timur",
      jenis: "hotel",
      harga: 1200000,
      fasilitas: "Restoran, galeri seni",
      promo: "",
    },
  ];
  function getAccommodations() {
    var stored = readJSON("accommodationMaster", null);
    if (!Array.isArray(stored) || !stored.length) {
      writeJSON("accommodationMaster", DEFAULT_ACCOMMODATIONS);
      return DEFAULT_ACCOMMODATIONS.slice();
    }
    return stored;
  }
  function saveAccommodations(list) {
    writeJSON("accommodationMaster", list);
  }

  /* =====================================================
     FR-06: Customer service dari sisi pengguna
     ===================================================== */
  function initCustomerServiceForm() {
    var form = document.getElementById("customerServiceForm");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nama = document.getElementById("nama-lengkap").value.trim();
      var email = document.getElementById("email").value.trim();
      var subjek = document.getElementById("subjek").value || "lainnya";
      var pesan = document.getElementById("pesan").value.trim();
      if (!nama || !email || !pesan) {
        alert("Lengkapi nama, email, dan pesan terlebih dahulu.");
        return;
      }
      var messages = readJSON("csMessages", []);
      var message = {
        id: uid("CS"),
        nama: nama,
        email: email,
        subjek: subjek,
        pesan: pesan,
        status: "baru",
        reply: "",
        createdAt: nowISO(),
      };
      messages.unshift(message);
      writeJSON("csMessages", messages);
      form.reset();
      alert(
        "Terima kasih, " +
          nama +
          "! Pesan Anda telah diterima layanan customer service dan akan segera ditangani.",
      );
    });
  }

  /* =====================================================
     FR-07: Login & logout admin
     ===================================================== */
  var DEFAULT_ADMINS = [
    {
      id: "ADM-001",
      nama: "Admin Utama",
      email: "admin@bookingaja.id",
      password: "admin123",
      status: "aktif",
      lastLoginAt: null,
      activityCount: 0,
      permissions: { akomodasi: true, harga: true, reservasi: true, cs: true },
    },
  ];
  function getAdmins() {
    var stored = readJSON("adminAccounts", null);
    if (!Array.isArray(stored) || !stored.length) {
      writeJSON("adminAccounts", DEFAULT_ADMINS);
      return DEFAULT_ADMINS.slice();
    }
    return stored;
  }
  function saveAdmins(admins) {
    writeJSON("adminAccounts", admins);
  }

  function initAdminLogin() {
    var form = document.getElementById("admin-login-form");
    if (!form) return;
    getAdmins(); // seed akun admin default di localStorage saat halaman dimuat
    form.addEventListener("submit", function (event) {
      var username = (document.getElementById("admin-email") || {}).value;
      var password = (document.getElementById("admin-password") || {}).value;
      if (!username || !password) return;
      var admins = getAdmins();
      var admin = admins.find(function (a) {
        return a.email.toLowerCase() === String(username).trim().toLowerCase();
      });
      if (!admin) {
        alert(
          "Admin tidak ditemukan. Gunakan admin@bookingaja.id (password: admin123) untuk demo.",
        );
        event.preventDefault();
        return;
      }
      if (admin.status !== "aktif") {
        alert("Akun admin ini dinonaktifkan oleh pemilik web.");
        event.preventDefault();
        return;
      }
      if (admin.password !== password) {
        alert("Password admin salah.");
        event.preventDefault();
        return;
      }
      admin.lastLoginAt = nowISO();
      saveAdmins(admins);
      writeJSON("currentAdmin", admin);
      form.action = "admin.html";
    });
  }

  function initOwnerLogin() {
    var form = document.getElementById("internal-login-form");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      var id = (document.getElementById("internal-id") || {}).value;
      var password = (document.getElementById("internal-password") || {}).value;
      if (!id || !password) return;
      var ownerPasswordOverride = readJSON("ownerPasswordOverride", null);
      var ownerPassword = ownerPasswordOverride || "owner123";
      if (
        String(id).trim().toLowerCase() === "owner" &&
        password === ownerPassword
      ) {
        writeJSON("currentOwner", { nama: "Pemilik Web", loginAt: nowISO() });
        form.action = "owner.html";
        return;
      }
      alert(
        'Kredensial pemilik web salah. Gunakan ID "owner" untuk demo (password default: owner123).',
      );
      event.preventDefault();
    });
  }

  function initTamuLogin() {
    var form = document.getElementById("tamu-login-form");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      var email = ((document.getElementById("tamu-email") || {}).value || "")
        .trim()
        .toLowerCase();
      var password = (document.getElementById("tamu-password") || {}).value;
      if (!email || !password) return;
      var users = readJSON("userAccounts", []);
      var user = users.find(function (u) {
        return u.email === email;
      });
      if (!user) {
        alert(
          "Akun tidak ditemukan. Silakan daftar terlebih dahulu atau periksa email Anda.",
        );
        event.preventDefault();
        return;
      }
      if (user.status !== "terverifikasi") {
        alert("Akun ini belum terverifikasi. Silakan daftar ulang.");
        event.preventDefault();
        return;
      }
      if (user.password !== password) {
        alert("Password salah. Silakan coba lagi.");
        event.preventDefault();
        return;
      }
      writeJSON("currentUser", {
        id: user.id,
        nama: user.nama,
        email: user.email,
        phone: user.phone,
        loginAt: nowISO(),
      });
      form.action = "profile.html";
    });
  }

  function renderCurrentUserProfile() {
    var user = readJSON("currentUser", null);
    var admin = readJSON("currentAdmin", null);
    var owner = readJSON("currentOwner", null);
    var path = window.location.pathname.split("/").pop().toLowerCase();
    if (path === "profile.html" && !user && !admin && !owner) {
      window.location.href = "login.html";
      return;
    }
    // Admin dan pemilik web tetap bisa membuka halaman profil
    if (!user && (admin || owner)) return;
    if (!user || path !== "profile.html") return;
    var initials = user.nama
      .split(/\s+/)
      .map(function (word) {
        return word.charAt(0);
      })
      .join("")
      .toUpperCase()
      .slice(0, 2);
    var avatar = document.querySelector(".profile-avatar");
    if (avatar) avatar.textContent = initials || "BJ";
    var nameEl = document.querySelector(".profile-card h3");
    if (nameEl) nameEl.textContent = user.nama;
    var emailEl = document.querySelector(".profile-email");
    if (emailEl) emailEl.textContent = user.email;
    var welcome = document.querySelector(".dashboard-header h2");
    if (welcome) welcome.textContent = "Selamat Datang, " + user.nama + "!";
    var logoutLink = document.getElementById("profileLogoutButton");
    if (logoutLink) {
      logoutLink.addEventListener("click", function (event) {
        event.preventDefault();
        localStorage.removeItem("currentUser");
        window.location.href = "login.html";
      });
    }
  }

  function initLogout() {
    var adminLogout = document.getElementById("adminLogoutButton");
    if (adminLogout) {
      adminLogout.addEventListener("click", function (event) {
        event.preventDefault();
        localStorage.removeItem("currentAdmin");
        localStorage.removeItem("currentOwner");
        localStorage.removeItem("currentUser");
        alert("Anda telah logout dari dashboard admin (FR-07).");
        window.location.href = "login.html";
      });
    }
    var ownerLogout = document.getElementById("ownerLogoutButton");
    if (ownerLogout) {
      ownerLogout.addEventListener("click", function (event) {
        event.preventDefault();
        localStorage.removeItem("currentAdmin");
        localStorage.removeItem("currentOwner");
        localStorage.removeItem("currentUser");
        alert("Anda telah logout dari dashboard pemilik web (FR-12).");
        window.location.href = "login.html";
      });
    }
  }

  /* =====================================================
     FR-08: Kelola data hotel & villa
     ===================================================== */
  function renderAdminAccommodations() {
    var body = document.getElementById("admin-akomodasi-body");
    if (!body) return;
    var list = getAccommodations();
    body.innerHTML =
      list
        .map(function (item) {
          return (
            "<tr>" +
            "<td>" +
            escapeHTML(item.id) +
            "</td>" +
            "<td>" +
            escapeHTML(item.nama) +
            "</td>" +
            "<td>" +
            escapeHTML(item.lokasi) +
            "</td>" +
            "<td>" +
            escapeHTML(item.jenis) +
            "</td>" +
            "<td>" +
            formatRp(item.harga) +
            "</td>" +
            '<td><button type="button" class="btn btn-outline btn-sm" data-akm-delete="' +
            escapeHTML(item.id) +
            '">Hapus</button></td>' +
            "</tr>"
          );
        })
        .join("") || '<tr><td colspan="6">Belum ada data akomodasi.</td></tr>';
  }

  function initAccommodationForm() {
    var toggle = document.getElementById("accommodation-add-toggle");
    var container = document.getElementById("accommodation-add-container");
    var form = document.getElementById("accommodationAddForm");
    if (toggle && container) {
      toggle.addEventListener("click", function () {
        container.classList.toggle("feature-hidden");
        toggle.textContent = container.classList.contains("feature-hidden")
          ? "Tambah Akomodasi"
          : "Tutup Form";
      });
    }
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nama = document.getElementById("akm-nama").value.trim();
      var lokasi = document.getElementById("akm-lokasi").value.trim();
      var jenis = document.getElementById("akm-jenis").value;
      var harga = Number(document.getElementById("akm-harga").value);
      if (!nama || !lokasi || !(harga > 0)) {
        alert("Lengkapi data akomodasi terlebih dahulu.");
        return;
      }
      var list = getAccommodations();
      var nextNumber =
        list.reduce(function (max, item) {
          var match = String(item.id).match(/AKM-(\d+)/);
          return match ? Math.max(max, Number(match[1])) : max;
        }, 0) + 1;
      var id = "AKM-" + String(nextNumber).padStart(3, "0");
      list.push({
        id: id,
        nama: nama,
        lokasi: lokasi,
        jenis: jenis,
        harga: harga,
        fasilitas: "",
        promo: "",
      });
      saveAccommodations(list);
      logAdminActivity("Menambahkan akomodasi baru: " + nama + " (" + id + ")");
      form.reset();
      container.classList.add("feature-hidden");
      renderAdminAccommodations();
      renderAdminPrices();
      alert(
        "Akomodasi " + nama + " berhasil ditambahkan dengan ID " + id + ".",
      );
    });
  }

  /* =====================================================
     FR-09: Kelola harga, fasilitas, dan promo
     ===================================================== */
  function renderAdminPrices() {
    var body = document.getElementById("admin-harga-body");
    if (!body) return;
    var list = getAccommodations();
    body.innerHTML =
      list
        .map(function (item) {
          return (
            '<tr data-akm-row="' +
            escapeHTML(item.id) +
            '">' +
            "<td>" +
            escapeHTML(item.nama) +
            "</td>" +
            '<td><input type="number" min="0" value="' +
            Number(item.harga) +
            '" data-akm-price="' +
            escapeHTML(item.id) +
            '" aria-label="Harga ' +
            escapeHTML(item.nama) +
            '" style="width:140px;"></td>' +
            '<td><input type="text" value="' +
            escapeHTML(item.fasilitas) +
            '" data-akm-fasilitas="' +
            escapeHTML(item.id) +
            '" aria-label="Fasilitas ' +
            escapeHTML(item.nama) +
            '" style="width:180px;"></td>' +
            '<td><input type="text" value="' +
            escapeHTML(item.promo) +
            '" data-akm-promo="' +
            escapeHTML(item.id) +
            '" aria-label="Promo ' +
            escapeHTML(item.nama) +
            '" style="width:140px;"></td>' +
            '<td><button type="button" class="btn btn-primary btn-sm" data-akm-save="' +
            escapeHTML(item.id) +
            '">Simpan Perubahan</button></td>' +
            "</tr>"
          );
        })
        .join("") || '<tr><td colspan="5">Belum ada data akomodasi.</td></tr>';
  }

  function initPriceForm() {
    var body = document.getElementById("admin-harga-body");
    if (!body) return;
    body.addEventListener("click", function (event) {
      var button = event.target.closest("[data-akm-save]");
      if (!button) return;
      var id = button.getAttribute("data-akm-save");
      var list = getAccommodations();
      var item = list.find(function (entry) {
        return entry.id === id;
      });
      if (!item) return;
      var priceInput = body.querySelector('[data-akm-price="' + id + '"]');
      var fasilitasInput = body.querySelector(
        '[data-akm-fasilitas="' + id + '"]',
      );
      var promoInput = body.querySelector('[data-akm-promo="' + id + '"]');
      var newPrice = Number(priceInput && priceInput.value);
      if (!(newPrice > 0)) {
        alert("Harga harus berupa angka lebih dari nol.");
        return;
      }
      item.harga = newPrice;
      item.fasilitas = fasilitasInput
        ? fasilitasInput.value.trim()
        : item.fasilitas;
      item.promo = promoInput ? promoInput.value.trim() : item.promo;
      saveAccommodations(list);
      logAdminActivity(
        "Memperbarui harga/fasilitas/promo akomodasi " +
          item.nama +
          " (" +
          id +
          ")",
      );
      alert("Perubahan untuk " + item.nama + " telah disimpan (FR-09).");
      renderAdminAccommodations();
    });
  }

  function initAccommodationDelete() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-akm-delete]");
      if (!button) return;
      var id = button.getAttribute("data-akm-delete");
      if (!confirm("Hapus akomodasi " + id + "?")) return;
      var list = getAccommodations();
      var target = list.find(function (item) {
        return item.id === id;
      });
      saveAccommodations(
        list.filter(function (item) {
          return item.id !== id;
        }),
      );
      logAdminActivity(
        "Menghapus akomodasi " + (target ? target.nama : id) + " (" + id + ")",
      );
      renderAdminAccommodations();
      renderAdminPrices();
    });
  }

  /* =====================================================
     FR-10: Kelola data & status reservasi
     ===================================================== */
  function getBookingsData() {
    return readJSON("reservationHistory", []).filter(function (item) {
      return item && item.bookingId;
    });
  }
  function saveBookingsData(bookings) {
    writeJSON("reservationHistory", bookings);
  }

  function renderAdminReservations() {
    var listEl = document.getElementById("admin-reservations-list");
    var totalEl = document.getElementById("admin-total-reservations");
    var confirmedEl = document.getElementById("admin-confirmed-count");
    if (!listEl) return;
    var bookings = getBookingsData();
    var confirmed = readJSON("confirmedReservations", []);
    var allCount = bookings.length + confirmed.length;
    if (totalEl) totalEl.textContent = allCount;
    if (confirmedEl)
      confirmedEl.textContent =
        bookings.filter(function (b) {
          return b.bookingStatus === "confirmed";
        }).length + confirmed.length;

    var rows = bookings
      .map(function (booking) {
        var statusLabel =
          booking.bookingStatus === "cancelled"
            ? "Dibatalkan"
            : booking.bookingStatus === "completed"
              ? "Selesai"
              : booking.bookingStatus === "confirmed"
                ? "Dikonfirmasi"
                : "Menunggu Pembayaran";
        var statusClass =
          booking.bookingStatus === "cancelled"
            ? "dibatalkan"
            : booking.bookingStatus === "pending"
              ? "menunggu"
              : "diproses";
        return (
          '<div class="cs-message-card">' +
          "<header><div><strong>" +
          escapeHTML(booking.bookingId) +
          "</strong> &mdash; " +
          escapeHTML(booking.hotel || "-") +
          '<div class="cs-meta">' +
          escapeHTML(booking.nama || "-") +
          " &middot; " +
          escapeHTML(booking.room || "-") +
          " &middot; Check-in " +
          escapeHTML(booking.checkIn || "-") +
          "</div></div>" +
          '<span class="status-badge status-badge--' +
          statusClass +
          '">' +
          statusLabel +
          "</span></header>" +
          '<div class="cs-meta">Total: ' +
          escapeHTML(booking.total || formatRp(booking.totalAmount)) +
          " &middot; Dibuat " +
          formatTanggal(booking.createdAt) +
          "</div>" +
          '<div class="cs-reply-row">' +
          '<select data-rsv-status="' +
          escapeHTML(booking.bookingId) +
          '" aria-label="Ubah status reservasi">' +
          ["pending", "confirmed", "completed", "cancelled"]
            .map(function (value) {
              return (
                '<option value="' +
                value +
                '"' +
                (booking.bookingStatus === value ? " selected" : "") +
                ">" +
                {
                  pending: "Menunggu Pembayaran",
                  confirmed: "Dikonfirmasi",
                  completed: "Selesai",
                  cancelled: "Dibatalkan",
                }[value] +
                "</option>"
              );
            })
            .join("") +
          "</select>" +
          '<button type="button" class="btn btn-primary btn-sm" data-rsv-save="' +
          escapeHTML(booking.bookingId) +
          '">Simpan Status</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-rsv-delete="' +
          escapeHTML(booking.bookingId) +
          '">Hapus</button>' +
          "</div></div>"
        );
      })
      .join("");

    var confirmedRows = confirmed
      .map(function (reservation) {
        return (
          '<div class="cs-message-card">' +
          "<header><div><strong>" +
          escapeHTML(reservation.id) +
          "</strong> &mdash; " +
          escapeHTML(reservation.hotel || "-") +
          '<div class="cs-meta">' +
          escapeHTML(reservation.nama || "-") +
          " &middot; " +
          escapeHTML(reservation.room || "-") +
          "</div></div>" +
          '<span class="status-badge status-badge--diproses">Dikonfirmasi</span></header>' +
          '<div class="cs-reply-row"><button type="button" class="btn btn-outline btn-sm" data-cnf-delete="' +
          escapeHTML(reservation.id) +
          '">Hapus</button></div>' +
          "</div>"
        );
      })
      .join("");

    listEl.innerHTML =
      rows + confirmedRows ||
      '<p class="empty-message">Belum ada reservasi untuk dikelola.</p>';
  }

  function initReservationManagement() {
    var listEl = document.getElementById("admin-reservations-list");
    if (!listEl) return;
    listEl.addEventListener("click", function (event) {
      var save = event.target.closest("[data-rsv-save]");
      if (save) {
        var id = save.getAttribute("data-rsv-save");
        var select = listEl.querySelector('[data-rsv-status="' + id + '"]');
        var bookings = getBookingsData();
        var booking = bookings.find(function (b) {
          return b.bookingId === id;
        });
        if (booking && select) {
          booking.bookingStatus = select.value;
          saveBookingsData(bookings);
          logAdminActivity(
            "Mengubah status reservasi " + id + " menjadi " + select.value,
          );
          renderAdminReservations();
          alert("Status reservasi " + id + " diperbarui (FR-10).");
        }
        return;
      }
      var remove = event.target.closest("[data-rsv-delete]");
      if (remove && confirm("Hapus reservasi ini dari data admin?")) {
        var targetId = remove.getAttribute("data-rsv-delete");
        saveBookingsData(
          getBookingsData().filter(function (b) {
            return b.bookingId !== targetId;
          }),
        );
        logAdminActivity("Menghapus reservasi " + targetId);
        renderAdminReservations();
        return;
      }
      var cnfRemove = event.target.closest("[data-cnf-delete]");
      if (cnfRemove && confirm("Hapus reservasi terkonfirmasi ini?")) {
        var cnfId = cnfRemove.getAttribute("data-cnf-delete");
        writeJSON(
          "confirmedReservations",
          readJSON("confirmedReservations", []).filter(function (r) {
            return r.id !== cnfId;
          }),
        );
        logAdminActivity("Menghapus reservasi terkonfirmasi " + cnfId);
        renderAdminReservations();
      }
    });
  }

  /* =====================================================
     FR-11: Admin menangani pesan customer service
     ===================================================== */
  function renderCsMessages() {
    var container = document.getElementById("admin-cs-list");
    if (!container) return;
    var messages = readJSON("csMessages", []);
    if (!messages.length) {
      container.innerHTML =
        '<p class="empty-message">Belum ada pertanyaan dari pengguna.</p>';
      return;
    }
    container.innerHTML = messages
      .map(function (message) {
        var badge =
          message.status === "dibalas"
            ? '<span class="status-badge status-badge--dibalas">Dibalas</span>'
            : '<span class="status-badge status-badge--baru">Baru</span>';
        var replyBlock = message.reply
          ? '<div class="cs-reply"><strong>Balasan:</strong> ' +
            escapeHTML(message.reply) +
            "</div>"
          : "";
        return (
          '<div class="cs-message-card">' +
          "<header><div><strong>" +
          escapeHTML(message.nama) +
          "</strong> &lt;" +
          escapeHTML(message.email) +
          "&gt;" +
          '<div class="cs-meta">Subjek: ' +
          escapeHTML(message.subjek) +
          " &middot; " +
          formatTanggal(message.createdAt) +
          "</div></div>" +
          badge +
          "</header>" +
          "<p>" +
          escapeHTML(message.pesan) +
          "</p>" +
          replyBlock +
          '<div class="cs-reply-row">' +
          '<input type="text" data-cs-reply-input="' +
          escapeHTML(message.id) +
          '" placeholder="Tulis balasan...">' +
          '<button type="button" class="btn btn-primary btn-sm" data-cs-reply="' +
          escapeHTML(message.id) +
          '">Kirim Balasan</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-cs-delete="' +
          escapeHTML(message.id) +
          '">Hapus</button>' +
          "</div></div>"
        );
      })
      .join("");
  }

  function initCsManagement() {
    var container = document.getElementById("admin-cs-list");
    if (!container) return;
    container.addEventListener("click", function (event) {
      var reply = event.target.closest("[data-cs-reply]");
      if (reply) {
        var id = reply.getAttribute("data-cs-reply");
        var input = container.querySelector(
          '[data-cs-reply-input="' + id + '"]',
        );
        var text = input && input.value.trim();
        if (!text) {
          alert("Tulis balasan terlebih dahulu.");
          return;
        }
        var messages = readJSON("csMessages", []);
        var message = messages.find(function (m) {
          return m.id === id;
        });
        if (message) {
          message.reply = text;
          message.status = "dibalas";
          message.repliedAt = nowISO();
          writeJSON("csMessages", messages);
          logAdminActivity("Membalas pesan customer service " + id);
          renderCsMessages();
          alert("Balasan tersimpan (FR-11).");
        }
        return;
      }
      var remove = event.target.closest("[data-cs-delete]");
      if (remove && confirm("Hapus pesan ini?")) {
        var targetId = remove.getAttribute("data-cs-delete");
        writeJSON(
          "csMessages",
          readJSON("csMessages", []).filter(function (m) {
            return m.id !== targetId;
          }),
        );
        logAdminActivity("Menghapus pesan customer service " + targetId);
        renderCsMessages();
      }
    });
  }

  /* =====================================================
     FR-13: Laporan pemilik web
     ===================================================== */
  function renderOwnerReports() {
    var tableBody = document.getElementById("owner-transaksi-body");
    if (!tableBody) return;
    var bookings = getBookingsData();
    var confirmed = readJSON("confirmedReservations", []);
    var paidTotal = bookings
      .filter(function (b) {
        return b.paymentStatus === "paid";
      })
      .reduce(function (sum, b) {
        return sum + (Number(b.totalAmount) || 0);
      }, 0);

    var totalEl = document.getElementById("owner-total-transaksi");
    var incomeEl = document.getElementById("owner-total-pendapatan");
    if (totalEl) totalEl.textContent = bookings.length + confirmed.length;
    if (incomeEl) incomeEl.textContent = formatRp(paidTotal);

    tableBody.innerHTML =
      bookings
        .map(function (booking) {
          var statusLabel =
            booking.bookingStatus === "cancelled"
              ? "Dibatalkan"
              : booking.bookingStatus === "completed"
                ? "Selesai"
                : booking.bookingStatus === "confirmed"
                  ? "Dikonfirmasi"
                  : "Menunggu Pembayaran";
          var statusClass =
            booking.bookingStatus === "cancelled"
              ? "dibatalkan"
              : booking.bookingStatus === "pending"
                ? "menunggu"
                : "selesai";
          return (
            "<tr><td>" +
            escapeHTML(booking.bookingId) +
            "</td><td>" +
            escapeHTML(booking.nama || "-") +
            "</td><td>" +
            escapeHTML(booking.hotel || "-") +
            "</td><td>" +
            escapeHTML(booking.checkIn || "-") +
            "</td><td>" +
            escapeHTML(booking.checkOut || "-") +
            "</td><td>" +
            escapeHTML(booking.total || formatRp(booking.totalAmount)) +
            '</td><td><span class="status-badge status-badge--' +
            statusClass +
            '">' +
            statusLabel +
            "</span></td></tr>"
          );
        })
        .join("") ||
      '<tr><td colspan="7">Belum ada transaksi reservasi.</td></tr>';
  }

  /* =====================================================
     FR-14: Daftar & pemantauan admin
     FR-15: Hak akses admin
     ===================================================== */
  function renderOwnerAdmins() {
    var adminBody = document.getElementById("owner-admin-body");
    var accessBody = document.getElementById("owner-akses-body");
    if (!adminBody && !accessBody) return;
    var admins = getAdmins();
    var activities = readJSON("adminActivities", []);
    var currentAdmin = readJSON("currentAdmin", null);
    var currentOwner = readJSON("currentOwner", null);

    var adminCountEl = document.getElementById("owner-jumlah-admin");
    var activityCountEl = document.getElementById("owner-aktivitas-admin");
    var lastLoginEl = document.getElementById("owner-login-terakhir");
    if (adminCountEl) adminCountEl.textContent = admins.length;
    if (activityCountEl) activityCountEl.textContent = activities.length;
    if (lastLoginEl)
      lastLoginEl.textContent = formatTanggal(
        (currentOwner && currentOwner.loginAt) ||
          (currentAdmin && currentAdmin.lastLoginAt) ||
          null,
      );

    if (adminBody) {
      adminBody.innerHTML =
        admins
          .map(function (admin) {
            return (
              "<tr><td>" +
              escapeHTML(admin.nama) +
              "<br><small>" +
              escapeHTML(admin.email) +
              "</small></td>" +
              "<td>" +
              formatTanggal(admin.lastLoginAt) +
              "</td>" +
              "<td>" +
              Number(admin.activityCount || 0) +
              " aktivitas</td>" +
              '<td><span class="status-badge status-badge--' +
              (admin.status === "aktif" ? "aktif" : "nonaktif") +
              '">' +
              (admin.status === "aktif" ? "Aktif" : "Nonaktif") +
              "</span></td></tr>"
            );
          })
          .join("") ||
        '<tr><td colspan="4">Belum ada admin terdaftar.</td></tr>';
    }

    if (accessBody) {
      accessBody.innerHTML =
        admins
          .map(function (admin) {
            var permissions = admin.permissions || {};
            var cells = ["akomodasi", "harga", "reservasi", "cs"]
              .map(function (key) {
                var checked = permissions[key] ? " checked" : "";
                var label = {
                  akomodasi: "Kelola Akomodasi",
                  harga: "Kelola Harga &amp; Promo",
                  reservasi: "Kelola Reservasi",
                  cs: "Layanan CS",
                }[key];
                return (
                  '<td><label><input type="checkbox" data-perm="' +
                  escapeHTML(admin.id) +
                  "|" +
                  key +
                  '"' +
                  checked +
                  "> " +
                  label +
                  "</label></td>"
                );
              })
              .join("");
            return (
              "<tr><td>" +
              escapeHTML(admin.nama) +
              "</td>" +
              cells +
              '<td><button type="button" class="btn btn-outline btn-sm" data-admin-toggle="' +
              escapeHTML(admin.id) +
              '">' +
              (admin.status === "aktif" ? "Nonaktifkan" : "Aktifkan") +
              "</button></td></tr>"
            );
          })
          .join("") ||
        '<tr><td colspan="6">Belum ada admin terdaftar.</td></tr>';
    }
  }

  function initOwnerAdminManagement() {
    var accessBody = document.getElementById("owner-akses-body");
    if (!accessBody) return;
    accessBody.addEventListener("change", function (event) {
      var checkbox = event.target.closest("[data-perm]");
      if (!checkbox) return;
      var parts = checkbox.getAttribute("data-perm").split("|");
      var admins = getAdmins();
      var admin = admins.find(function (a) {
        return a.id === parts[0];
      });
      if (admin) {
        admin.permissions = admin.permissions || {};
        admin.permissions[parts[1]] = checkbox.checked;
        saveAdmins(admins);
        alert(
          "Hak akses " +
            parts[1] +
            " untuk " +
            admin.nama +
            " diperbarui (FR-15).",
        );
      }
    });
    accessBody.addEventListener("click", function (event) {
      var button = event.target.closest("[data-admin-toggle]");
      if (!button) return;
      var id = button.getAttribute("data-admin-toggle");
      var admins = getAdmins();
      var admin = admins.find(function (a) {
        return a.id === id;
      });
      if (admin) {
        admin.status = admin.status === "aktif" ? "nonaktif" : "aktif";
        saveAdmins(admins);
        alert(
          "Status admin " + admin.nama + " kini " + admin.status + " (FR-15).",
        );
        renderOwnerAdmins();
      }
    });
  }

  /* =====================================================
     FR-16: Registrasi & verifikasi akun pengguna
     ===================================================== */
  function initRegistration() {
    var form = document.getElementById("registerForm");
    if (!form) return;
    var alertBox = document.getElementById("registerAlert");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nama = document.getElementById("reg-nama").value.trim();
      var email = document
        .getElementById("reg-email")
        .value.trim()
        .toLowerCase();
      var password = document.getElementById("reg-password").value;
      var password2 = document.getElementById("reg-password2").value;
      var phone = document.getElementById("reg-phone").value.trim();

      if (!nama || !email || !password || !phone) {
        alert("Semua kolom wajib diisi.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Format email tidak valid.");
        return;
      }
      if (
        password.length < 8 ||
        !/[a-zA-Z]/.test(password) ||
        !/[0-9]/.test(password)
      ) {
        alert("Password minimal 8 karakter dan mengandung huruf serta angka.");
        return;
      }
      if (password !== password2) {
        alert("Konfirmasi password tidak sama.");
        return;
      }
      if (!/^0\d{8,12}$/.test(phone)) {
        alert("Nomor telepon tidak valid (contoh: 081234567890).");
        return;
      }

      var users = readJSON("userAccounts", []);
      if (
        users.some(function (user) {
          return user.email === email;
        })
      ) {
        alert("Email sudah terdaftar. Silakan gunakan email lain atau masuk.");
        return;
      }

      // Verifikasi akun (FR-16): kode 6 digit dikirim/ditampilkan untuk dikonfirmasi
      var verificationCode = String(
        Math.floor(100000 + Math.random() * 900000),
      );
      var account = {
        id: uid("USR"),
        nama: nama,
        email: email,
        password: password,
        phone: phone,
        status: "menunggu-verifikasi",
        verificationCode: verificationCode,
        createdAt: nowISO(),
      };

      var entered = window.prompt(
        "Verifikasi akun (FR-16)\nKode verifikasi untuk " +
          email +
          ":\n\n" +
          verificationCode +
          "\n\nMasukkan kode verifikasi untuk mengaktifkan akun:",
      );
      if (entered === null) {
        alert("Pendaftaran dibatalkan.");
        return;
      }
      if (entered.trim() !== verificationCode) {
        alert("Kode verifikasi salah. Pendaftaran gagal, silakan coba lagi.");
        return;
      }

      account.status = "terverifikasi";
      account.verifiedAt = nowISO();
      delete account.verificationCode;
      users.push(account);
      writeJSON("userAccounts", users);

      if (alertBox) {
        alertBox.className = "register-verified";
        alertBox.textContent =
          "Akun " +
          email +
          " berhasil diverifikasi! Anda dapat masuk sekarang.";
      }
      form.reset();
      alert(
        "Verifikasi berhasil! Akun Anda aktif dan dapat digunakan untuk login (FR-16).",
      );
      window.location.href = "login.html";
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initCustomerServiceForm();
    initAdminLogin();
    initOwnerLogin();
    initTamuLogin();
    renderCurrentUserProfile();
    initAccommodationForm();
    initAccommodationDelete();
    initPriceForm();
    initReservationManagement();
    initCsManagement();
    initOwnerAdminManagement();
    initRegistration();

    renderAdminAccommodations();
    renderAdminPrices();
    renderAdminReservations();
    renderCsMessages();
    renderOwnerReports();
    renderOwnerAdmins();
  });
})();
