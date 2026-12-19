import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "./supabase";

function extractReportedUsername(targetText = "") {
  const match = String(targetText).match(/@([a-zA-Z0-9_]+)/);
  return match ? match[1].toLowerCase() : "";
}

function extractReportedPostId(targetText = "") {
  const match = String(targetText).match(/#gonderi-([^?\\s#&]+)/);
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

const ACCEPT_BTN_STYLE = {
  padding: "9px 18px",
  borderRadius: "999px",
  border: "none",
  background: "#173b2b",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "0.88rem",
  cursor: "pointer",
  boxShadow: "0 2px 6px rgba(23, 59, 43, 0.18)",
};

const REJECT_BTN_STYLE = {
  padding: "9px 18px",
  borderRadius: "999px",
  border: "1.5px solid #f0c2c2",
  background: "#fff5f5",
  color: "#b42318",
  fontWeight: 600,
  fontSize: "0.88rem",
  cursor: "pointer",
};

const getReportStatusLabel = (status) =>
  ({
    received: "Yeni şikâyet",
    reviewing: "İnceleniyor",
    accepted: "Kabul edildi",
    rejected: "Reddedildi",
  }[status] || status || "Yeni şikâyet");

const getReportStatusBadgeStyle = (status) => {
  if (status === "accepted") {
    return { background: "#e6f4ea", color: "#137333", border: "1px solid #b7e1cd" };
  }
  if (status === "rejected") {
    return { background: "#fcebea", color: "#b42318", border: "1px solid #f5c2c0" };
  }
  if (status === "reviewing") {
    return { background: "#fff8e6", color: "#8a5a00", border: "1px solid #f0d58a" };
  }
  return { background: "#eef3ef", color: "#45584e", border: "1px solid #dce5de" };
};

export default function AdminPanel({
  isActive,
  user,
  isAdmin,
  posts,
  openUserProfile,
  setActivePage,
}) {
  // Yönetici paneli state'leri
  const [adminReports, setAdminReports] = useState([]);
  const [adminReportsLoading, setAdminReportsLoading] = useState(false);
  const [adminReportsError, setAdminReportsError] = useState("");
  const [adminStatusFilter, setAdminStatusFilter] = useState("active");
  const [adminReportPage, setAdminReportPage] = useState(0);
  const ADMIN_REPORTS_PER_PAGE = 20;
  const [selectedAdminReport, setSelectedAdminReport] = useState(null);
  const [adminActionBusyId, setAdminActionBusyId] = useState(null);
  const [adminFeedback, setAdminFeedback] = useState("");
  const [targetHistorySearch, setTargetHistorySearch] = useState("");
  const [sanctionModalReport, setSanctionModalReport] = useState(null);
  const [sanctionType, setSanctionType] = useState("warning");
  const [sanctionReason, setSanctionReason] = useState("");
  const [sanctionSubmitting, setSanctionSubmitting] = useState(false);

  const handleGoToReportedMemberProfile = async (reportItem) => {
    if (!reportItem) return;
    setAdminFeedback("");
    try {
      const handle = extractReportedUsername(reportItem.target);
      if (handle) {
        const { data: memberProfile, error } = await supabase
          .from("profiles")
          .select("id, username")
          .ilike("username", handle)
          .maybeSingle();
        if (error) throw error;
        if (memberProfile?.id) {
          await openUserProfile(memberProfile.id);
          return;
        }
      }
 
      const postId = extractReportedPostId(reportItem.target);
      if (postId) {
        const localPost = posts.find((p) => String(p.id) === String(postId));
        if (localPost?.user_id) {
          await openUserProfile(localPost.user_id);
          return;
        }
        const { data: dbPost, error: postError } = await supabase
          .from("posts")
          .select("user_id")
          .eq("id", postId)
          .maybeSingle();
        if (postError) throw postError;
        if (dbPost?.user_id) {
          await openUserProfile(dbPost.user_id);
          return;
        }
      }
 
      setAdminFeedback(
        "Hedef alandan doğrudan bir üye profili eşleştirilemedi. @kullaniciadı veya gönderi bağlantısını kontrol edin."
      );
    } catch (err) {
      console.error("Şikâyet edilen üye profili açılamadı:", err);
      setAdminFeedback("Üye profili açılırken hata oluştu: " + err.message);
    }
  };
 
  const loadAdminReports = async () => {
    if (!user || !isAdmin) return;
    setAdminReportsLoading(true);
    setAdminReportsError("");
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("id, reporter_id, target, reason, description, status, created_at, updated_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
 
      const rows = data || [];
      const reporterIds = [...new Set(rows.map((r) => r.reporter_id).filter(Boolean))];
      let reporterMap = new Map();
 
      if (reporterIds.length > 0) {
        const { data: reporterProfiles, error: profErr } = await supabase
          .from("profiles")
          .select("id, username, first_name, last_name")
          .in("id", reporterIds);
        if (!profErr && reporterProfiles) {
          reporterMap = new Map(reporterProfiles.map((p) => [p.id, p]));
        }
      }
 
      const enriched = rows.map((row) => ({
        ...row,
        status: row.status || "received",
        reporter_profile: reporterMap.get(row.reporter_id) || null,
      }));
 
      setAdminReports(enriched);
      if (selectedAdminReport) {
        const updatedSel = enriched.find((item) => item.id === selectedAdminReport.id) || null;
        setSelectedAdminReport(updatedSel);
      }
    } catch (err) {
      console.error("Yönetici şikâyet listesi yüklenemedi:", err);
      setAdminReportsError(
        "Şikâyetler yüklenemedi. Supabase'de reports tablosu için yönetici SELECT RLS iznini kontrol edin: " +
          err.message
      );
    } finally {
      setAdminReportsLoading(false);
    }
  };
 
  const updateAdminReportStatus = async (reportId, nextStatus) => {
    if (!user || !isAdmin || !reportId || adminActionBusyId) return;
 
    const currentReport = adminReports.find((item) => item.id === reportId);
    if (currentReport && ["accepted", "rejected"].includes(currentReport.status)) {
      setAdminFeedback("Bu şikâyet sonuçlandırılmış. Verilen karar sonradan değiştirilemez.");
      return;
    }
    if (!["reviewing", "rejected"].includes(nextStatus)) {
      setAdminFeedback("Geçersiz şikâyet durumu.");
      return;
    }
 
    setAdminActionBusyId(reportId);
    setAdminFeedback("");
    try {
      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from("reports")
        .update({ status: nextStatus, updated_at: nowIso })
        .eq("id", reportId)
        .select("id, reporter_id, target, reason, description, status, created_at, updated_at")
        .single();
      if (error) throw error;
 
      setAdminReports((prev) =>
        prev.map((item) =>
          item.id === reportId
            ? {
                ...item,
                status: data?.status || nextStatus,
                updated_at: data?.updated_at || nowIso,
              }
            : item
        )
      );
 
      if (selectedAdminReport?.id === reportId) {
        setSelectedAdminReport((prev) =>
          prev
            ? {
                ...prev,
                status: data?.status || nextStatus,
                updated_at: data?.updated_at || nowIso,
              }
            : null
        );
      }
 
      setAdminFeedback(`Şikâyet durumu "${nextStatus}" olarak güncellendi.`);
    } catch (err) {
      console.error("Şikâyet durumu güncellenemedi:", err);
      setAdminFeedback(
        "Durum güncellenemedi. Supabase'de reports tablosu için UPDATE RLS iznini kontrol edin: " +
          err.message
      );
    } finally {
      setAdminActionBusyId(null);
    }
  };
 
  const openSanctionDialog = (reportItem) => {
    if (!reportItem || !isAdmin) return;
    if (["accepted", "rejected"].includes(reportItem.status)) {
      setAdminFeedback("Bu şikâyet sonuçlandırılmış. Aynı şikâyet üzerinde yeniden işlem yapılamaz.");
      return;
    }
    setSanctionModalReport(reportItem);
    setSanctionType("warning");
    setSanctionReason(reportItem.description || reportItem.reason || "");
    setAdminFeedback("");
  };
 
  const resolveReportedMember = async (reportItem) => {
    if (!reportItem?.target) throw new Error("Şikâyet hedefi boş.");
    const targetText = String(reportItem.target).trim();
 
    const postId = extractReportedPostId(targetText);
    if (postId) {
      const localPost = posts.find((post) => String(post.id) === String(postId));
      if (localPost?.user_id) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, username, account_status, restricted_until, ban_reason, warning_count")
          .eq("id", localPost.user_id)
          .maybeSingle();
        if (error) throw error;
        if (data) return data;
      }
      const { data: dbPost, error: postError } = await supabase
        .from("posts")
        .select("user_id")
        .eq("id", postId)
        .maybeSingle();
      if (postError) throw postError;
      if (dbPost?.user_id) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, username, account_status, restricted_until, ban_reason, warning_count")
          .eq("id", dbPost.user_id)
          .maybeSingle();
        if (error) throw error;
        if (data) return data;
      }
    }
 
    const uuidMatch = targetText.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
    if (uuidMatch) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, account_status, restricted_until, ban_reason, warning_count")
        .eq("id", uuidMatch[0])
        .maybeSingle();
      if (error) throw error;
      if (data) return data;
    }
 
    let handle = extractReportedUsername(targetText);
    if (!handle && /^@?[a-zA-Z0-9_]{2,30}$/.test(targetText)) {
      handle = targetText.replace(/^@/, "");
    }
    if (handle) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, account_status, restricted_until, ban_reason, warning_count")
        .ilike("username", handle)
        .maybeSingle();
      if (error) throw error;
      if (data) return data;
    }
 
    throw new Error("Şikâyet hedefinden üye otomatik olarak bulunamadı. Hedefin @kullanıcıadı veya #gonderi-ID biçiminde olduğundan emin olun.");
  };
 
  const applySanctionToReport = async () => {
    if (!user || !isAdmin || !sanctionModalReport || sanctionSubmitting) return;
    const reason = sanctionReason.trim();
    if (!reason) {
      setAdminFeedback("Ceza gerekçesini yazmalısınız.");
      return;
    }
 
    setSanctionSubmitting(true);
    setAdminFeedback("");
    let member = null;
    let previousProfileValues = null;
    let profileWasUpdated = false;
    try {
      member = await resolveReportedMember(sanctionModalReport);
      if (member.id === user.id) {
        throw new Error("Yönetici kendi hesabına bu panel üzerinden ceza veremez.");
      }
 
      const startsAt = new Date();
      let endsAt = null;
      let accountStatus = member.account_status || "active";
      let restrictedUntil = member.restricted_until || null;
      let warningCount = Number(member.warning_count) || 0;
      let sanctionTypeValue = sanctionType;
 
      const durationDays = {
        "1_day": 1,
        "7_days": 7,
        "30_days": 30,
        "1_year": 365,
      };
 
      if (sanctionType === "warning") {
        warningCount += 1;
      } else if (sanctionType === "permanent") {
        accountStatus = "banned";
      } else {
        const days = durationDays[sanctionType];
        if (!days) throw new Error("Geçersiz ceza türü seçildi.");
        endsAt = new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000);
        accountStatus = "restricted";
        restrictedUntil = endsAt.toISOString();
      }
 
      const profilePatch = {
        account_status: accountStatus,
        restricted_until: restrictedUntil,
        ban_reason: reason,
        warning_count: warningCount,
      };
      previousProfileValues = {
        account_status: member.account_status,
        restricted_until: member.restricted_until,
        ban_reason: member.ban_reason,
        warning_count: member.warning_count,
      };
 
      const { data: updatedProfile, error: profileError } = await supabase
        .from("profiles")
        .update(profilePatch)
        .eq("id", member.id)
        .select("id")
        .maybeSingle();
      if (profileError) throw profileError;
      if (!updatedProfile?.id) {
        throw new Error("Üye profili güncellenemedi. Yönetici kimliği veya profiles UPDATE RLS politikasını kontrol edin.");
      }
      profileWasUpdated = true;
 
      const { error: sanctionError } = await supabase
        .from("user_sanctions")
        .insert({
          user_id: member.id,
          admin_id: user.id,
          sanction_type: sanctionTypeValue,
          reason,
          starts_at: startsAt.toISOString(),
          ends_at: endsAt ? endsAt.toISOString() : null,
          report_id: sanctionModalReport.id,
        });
      if (sanctionError) {
        // Ceza kaydı oluşturulamazsa profil değişikliğini geri al.
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
        profileWasUpdated = false;
        throw sanctionError;
      }
 
      const sanctionLabels = {
        warning: "Uyarı",
        "1_day": "1 günlük kısıtlama",
        "7_days": "7 günlük kısıtlama",
        "30_days": "30 günlük kısıtlama",
        "1_year": "1 yıllık kısıtlama",
        permanent: "Kalıcı engelleme",
      };
      const sanctionLabel = sanctionLabels[sanctionTypeValue] || "Topluluk yaptırımı";
      const nowIso = new Date().toISOString();
      const { data: reportData, error: reportError } = await supabase
        .from("reports")
        .update({ status: "accepted", updated_at: nowIso })
        .eq("id", sanctionModalReport.id)
        .select("id, status, updated_at")
        .single();
 
      if (!reportError) {
        setAdminReports((prev) => prev.map((item) =>
          item.id === sanctionModalReport.id
            ? { ...item, status: reportData?.status || "accepted", updated_at: reportData?.updated_at || nowIso }
            : item
        ));
        if (selectedAdminReport?.id === sanctionModalReport.id) {
          setSelectedAdminReport((prev) => prev ? { ...prev, status: "accepted", updated_at: nowIso } : null);
        }
      }
 
      // Ceza bildirimi hem yaptırım uygulanan üyeye hem de şikâyeti
      // oluşturan üyeye gönderilir. Bildirim hatası, uygulanmış cezayı geri almaz.
      const notificationRows = [
        {
          user_id: member.id,
          title: "Hesabınıza topluluk yaptırımı uygulandı",
          message: `${sanctionLabel}. Gerekçe: ${reason}`,
          type: "sanction",
          is_read: false,
          related_report_id: sanctionModalReport.id,
        },
      ];
      const reporterId = sanctionModalReport.reporter_id;
      if (reporterId && reporterId !== member.id && reporterId !== user.id) {
        notificationRows.push({
          user_id: reporterId,
          title: "Şikâyetiniz sonuçlandırıldı",
          message: `Şikâyetiniz incelendi ve kabul edildi. İlgili üyeye ${sanctionLabel.toLocaleLowerCase("tr-TR")} uygulandı.`,
          type: "report_resolved",
          is_read: false,
          related_report_id: sanctionModalReport.id,
        });
      }
 
      let notificationErrorMessage = "";
      const { error: notificationError } = await supabase
        .from("notifications")
        .insert(notificationRows);
      if (notificationError) {
        console.error("Ceza/şikâyet bildirimleri oluşturulamadı:", notificationError);
        notificationErrorMessage = ` Bildirimler gönderilemedi: ${notificationError.message}. notifications INSERT RLS politikasını kontrol edin.`;
      }
 
      setSanctionModalReport(null);
      if (reportError) {
        setAdminFeedback(`Ceza @${member.username || "üye"} hesabına uygulandı; ancak şikâyet durumu güncellenemedi: ${reportError.message}.${notificationErrorMessage}`);
      } else {
        setAdminFeedback(`${sanctionLabel} @${member.username || "üye"} hesabına uygulandı ve şikâyet kabul edildi.${notificationErrorMessage}`);
      }
    } catch (err) {
      console.error("Ceza uygulanamadı:", err);
      if (profileWasUpdated && member && previousProfileValues) {
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
      }
      setAdminFeedback("Ceza uygulanamadı: " + (err?.message || "Bilinmeyen hata"));
    } finally {
      setSanctionSubmitting(false);
    }
  };
 
  const filteredAdminReports = useMemo(() => {
    return adminReports.filter((item) => {
      if (adminStatusFilter === "resolved") {
        return ["accepted", "rejected"].includes(item.status);
      }
      return ["received", "reviewing"].includes(item.status);
    });
  }, [adminReports, adminStatusFilter]);
 
  const adminReportPageCount = Math.max(
    1,
    Math.ceil(filteredAdminReports.length / ADMIN_REPORTS_PER_PAGE)
  );
  const paginatedAdminReports = useMemo(() => {
    const start = adminReportPage * ADMIN_REPORTS_PER_PAGE;
    return filteredAdminReports.slice(start, start + ADMIN_REPORTS_PER_PAGE);
  }, [filteredAdminReports, adminReportPage]);
 
  useEffect(() => {
    if (adminReportPage >= adminReportPageCount) {
      setAdminReportPage(Math.max(0, adminReportPageCount - 1));
    }
  }, [adminReportPage, adminReportPageCount]);
 
  const reportHistoryForCurrentContext = useMemo(() => {
    const queryText = (
      targetHistorySearch.trim() ||
      selectedAdminReport?.target ||
      ""
    )
      .trim()
      .toLowerCase();
    if (!queryText) return adminReports;
    const cleanHandle = extractReportedUsername(queryText);
    return adminReports.filter((item) => {
      const targetLower = String(item.target || "").toLowerCase();
      const descLower = String(item.description || "").toLowerCase();
      return (
        targetLower.includes(queryText) ||
        descLower.includes(queryText) ||
        (cleanHandle && targetLower.includes(cleanHandle))
      );
    });
  }, [adminReports, targetHistorySearch, selectedAdminReport]);
 

  useEffect(() => {
    if (user && isAdmin && isActive) {
      loadAdminReports();
    }
  }, [user, isAdmin, isActive]);

  useEffect(() => {
    if (!user) {
      setAdminReports([]);
      setSelectedAdminReport(null);
      setSanctionModalReport(null);
      setAdminFeedback("");
      setAdminReportsError("");
      setAdminReportPage(0);
    }
  }, [user]);

  const renderAdminPanel = () => {
    if (!isAdmin) {
      return (
        <div className="coming-soon">
          <div>🛡️</div>
          <h2>Yetkisiz Erişim</h2>
          <p>ÇEÇEN DASKÜP Yönetici Paneli yalnızca yetkili yöneticilere açıktır.</p>
          <button type="button" onClick={() => setActivePage("Akış")}>
            Ana Akışa Dön
          </button>
        </div>
      );
    }
 
    return (
      <div
        className="feed"
        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
      >
        <div
          className="composer-card"
          style={{
            marginBottom: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: "#173b2b" }}>
              🛡️ ÇEÇEN DASKÜP Yönetici Paneli
            </h2>
            <p style={{ margin: "4px 0 0", color: "#54655c", fontSize: "0.9rem" }}>
              Gelen şikâyetleri inceleyin, durumlarını güncelleyin ve üye profillerine geçin.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAdminReports}
            disabled={adminReportsLoading}
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              border: "1.5px solid #173b2b",
              background: "#f4f9f6",
              color: "#173b2b",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {adminReportsLoading ? "Yenileniyor..." : "🔄 Listeyi Yenile"}
          </button>
        </div>
 
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          {[
            {
              key: "active",
              label: `Aktif şikâyetler (${adminReports.filter((r) => ["received", "reviewing"].includes(r.status)).length})`,
            },
            {
              key: "resolved",
              label: `Sonuçlandırılanlar (${adminReports.filter((r) => ["accepted", "rejected"].includes(r.status)).length})`,
            },
          ].map((tab) => {
            const active = adminStatusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setAdminStatusFilter(tab.key);
                  setAdminReportPage(0);
                  setSelectedAdminReport(null);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: "999px",
                  border: active ? "1.5px solid #173b2b" : "1px solid #dce5de",
                  background: active ? "#173b2b" : "#ffffff",
                  color: active ? "#ffffff" : "#294536",
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
 
        {adminReportsError && (
          <p role="alert" className="auth-message">
            {adminReportsError}
          </p>
        )}
 
        {adminFeedback && (
          <div
            role="status"
            style={{
              background: "#eef7f1",
              border: "1px solid #c3dfd0",
              color: "#173b2b",
              padding: "10px 14px",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.88rem",
            }}
          >
            {adminFeedback}
          </div>
        )}
 
        {selectedAdminReport && (
          <section
            className="post-card"
            style={{
              border: "2px solid #173b2b",
              background: "#fafdfb",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "10px",
              }}
            >
              <h3 style={{ margin: 0, color: "#173b2b" }}>
                📄 Şikâyet Detayı
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    borderRadius: "999px",
                    padding: "4px 10px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    ...getReportStatusBadgeStyle(selectedAdminReport.status),
                  }}
                >
                  {getReportStatusLabel(selectedAdminReport.status)} ({selectedAdminReport.status})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAdminReport(null)}
                  style={{
                    border: "1px solid #d5dfd9",
                    background: "#fff",
                    borderRadius: "8px",
                    padding: "4px 10px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  ✕ Kapat
                </button>
              </div>
            </div>
 
            <div style={{ display: "grid", gap: "6px", fontSize: "0.9rem" }}>
              <div>
                <strong>Hedef:</strong>{" "}
                <span style={{ overflowWrap: "anywhere" }}>
                  {selectedAdminReport.target}
                </span>
              </div>
              <div>
                <strong>Neden:</strong> {selectedAdminReport.reason}
              </div>
              <div>
                <strong>Şikâyet Eden:</strong>{" "}
                {selectedAdminReport.reporter_profile?.username
                  ? `@${selectedAdminReport.reporter_profile.username}`
                  : selectedAdminReport.reporter_id || "—"}
              </div>
              <div>
                <strong>Oluşturulma:</strong>{" "}
                {selectedAdminReport.created_at
                  ? new Date(selectedAdminReport.created_at).toLocaleString("tr-TR")
                  : "—"}
              </div>
              {selectedAdminReport.updated_at && (
                <div>
                  <strong>Son Güncelleme:</strong>{" "}
                  {new Date(selectedAdminReport.updated_at).toLocaleString("tr-TR")}
                </div>
              )}
              <div style={{ marginTop: "6px" }}>
                <strong>Açıklama:</strong>
                <p
                  style={{
                    margin: "6px 0 0",
                    padding: "10px 12px",
                    background: "#ffffff",
                    borderRadius: "10px",
                    border: "1px solid #e1e8e4",
                    whiteSpace: "pre-line",
                  }}
                >
                  {selectedAdminReport.description}
                </p>
              </div>
            </div>
 
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                marginTop: "14px",
              }}
            >
              {! ["accepted", "rejected"].includes(selectedAdminReport.status) && <>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => updateAdminReportStatus(selectedAdminReport.id, "reviewing")}
                  style={{ padding: "8px 14px", borderRadius: "999px", border: "1px solid #e0b84c", background: "#fff8e6", color: "#8a5a00", fontWeight: 700, cursor: "pointer" }}
                >
                  🔍 İncelemeye Al
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => openSanctionDialog(selectedAdminReport)}
                  style={ACCEPT_BTN_STYLE}
                >
                  ⚖️ Ceza Ver ve Kabul Et
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => updateAdminReportStatus(selectedAdminReport.id, "rejected")}
                  style={REJECT_BTN_STYLE}
                >
                  ❌ Reddet
                </button>
              </>}
              { ["accepted", "rejected"].includes(selectedAdminReport.status) && (
                <p style={{ margin: 0, color: "#52645a", fontWeight: 600 }}>Bu şikâyet sonuçlandırıldı; karar kilitlendi.</p>
              )}
              <button
                type="button"
                onClick={() => handleGoToReportedMemberProfile(selectedAdminReport)}
                style={{
                  padding: "9px 16px",
                  borderRadius: "999px",
                  border: "1.5px solid #173b2b",
                  background: "#ffffff",
                  color: "#173b2b",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                👤 Şikâyet Edilen Üyenin Profiline Git
              </button>
            </div>
          </section>
        )}
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            📋 Gelen Şikâyetler ({filteredAdminReports.length})
          </h3>
 
          {adminReportsLoading ? (
            <p>Şikâyetler yükleniyor...</p>
          ) : filteredAdminReports.length === 0 ? (
            <p style={{ color: "#68746c" }}>
              Seçili filtrede şikâyet bulunmuyor.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {paginatedAdminReports.map((report) => {
                const isBusy = adminActionBusyId === report.id;
                return (
                  <article
                    key={report.id}
                    style={{
                      border:
                        selectedAdminReport?.id === report.id
                          ? "1.5px solid #173b2b"
                          : "1px solid #dce5de",
                      borderRadius: "12px",
                      padding: "12px 14px",
                      background: "#ffffff",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <strong>{report.reason}</strong>
                        <div
                          style={{
                            fontSize: "0.84rem",
                            color: "#45584e",
                            marginTop: "2px",
                            overflowWrap: "anywhere",
                          }}
                        >
                          Hedef: <strong>{report.target}</strong>
                        </div>
                      </div>
                      <span
                        style={{
                          borderRadius: "999px",
                          padding: "4px 10px",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          ...getReportStatusBadgeStyle(report.status),
                        }}
                      >
                        {getReportStatusLabel(report.status)}
                      </span>
                    </div>
 
                    <p
                      style={{
                        margin: "8px 0",
                        fontSize: "0.86rem",
                        color: "#293830",
                      }}
                    >
                      {report.description}
                    </p>
 
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                        marginTop: "10px",
                      }}
                    >
                      <small style={{ color: "#68746c" }}>
                        {report.created_at
                          ? new Date(report.created_at).toLocaleString("tr-TR")
                          : "—"}
                      </small>
 
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAdminReport(report);
                            setTargetHistorySearch(report.target || "");
                          }}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #c5d4cb",
                            background: "#f5f9f6",
                            color: "#173b2b",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          🔍 Detay
                        </button>
                        {! ["accepted", "rejected"].includes(report.status) && <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateAdminReportStatus(report.id, "reviewing")
                          }
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #e0b84c",
                            background: "#fff8e6",
                            color: "#8a5a00",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          İncelemeye Al
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setSelectedAdminReport(report);
                            openSanctionDialog(report);
                          }}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "none",
                            background: "#173b2b",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          Ceza Ver / Kabul Et
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateAdminReportStatus(report.id, "rejected")
                          }
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #f0c2c2",
                            background: "#fff5f5",
                            color: "#b42318",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          Reddet
                        </button>
                        </>}
                        <button
                          type="button"
                          onClick={() => handleGoToReportedMemberProfile(report)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #173b2b",
                            background: "#ffffff",
                            color: "#173b2b",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          👤 Profil
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {!adminReportsLoading && filteredAdminReports.length > ADMIN_REPORTS_PER_PAGE && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 16 }}>
              <button type="button" disabled={adminReportPage === 0} onClick={() => setAdminReportPage((p) => Math.max(0, p - 1))}>← Önceki</button>
              <span>{adminReportPage + 1} / {adminReportPageCount}</span>
              <button type="button" disabled={adminReportPage + 1 >= adminReportPageCount} onClick={() => setAdminReportPage((p) => Math.min(adminReportPageCount - 1, p + 1))}>Sonraki →</button>
            </div>
          )}
        </div>
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            🕒 Şikâyet Geçmişi
          </h3>
          <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "12px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              value={targetHistorySearch}
              onChange={(e) => setTargetHistorySearch(e.target.value)}
              placeholder="@kullanıcı veya hedef bağlantısına göre geçmiş ara..."
              style={{
                flex: 1,
                minWidth: "220px",
                padding: "8px 12px",
                borderRadius: "10px",
                border: "1px solid #d5dfd9",
              }}
            />
            {targetHistorySearch && (
              <button
                type="button"
                onClick={() => setTargetHistorySearch("")}
                style={{
                  padding: "8px 12px",
                  borderRadius: "10px",
                  border: "1px solid #d5dfd9",
                  background: "#f5f7f6",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Temizle
              </button>
            )}
          </div>
 
          {reportHistoryForCurrentContext.length === 0 ? (
            <p style={{ color: "#68746c" }}>
              Bu kriterle eşleşen geçmiş şikâyet kaydı bulunamadı.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {reportHistoryForCurrentContext.map((item) => (
                <div
                  key={`hist-${item.id}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #e3ebe6",
                    background: "#fbfdfb",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: "0.86rem",
                        fontWeight: 700,
                        color: "#173b2b",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.target} — {item.reason}
                    </div>
                    <small style={{ color: "#68746c" }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString("tr-TR")
                        : "—"}
                    </small>
                  </div>
                  <span
                    style={{
                      borderRadius: "999px",
                      padding: "4px 10px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      ...getReportStatusBadgeStyle(item.status),
                    }}
                  >
                    {getReportStatusLabel(item.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
 
        {sanctionModalReport && (
          <div className="sanction-modal-backdrop" role="presentation">
            <section className="sanction-modal" role="dialog" aria-modal="true" aria-labelledby="sanction-modal-title">
              <div className="sanction-modal-header">
                <div>
                  <h3 id="sanction-modal-title">⚖️ Şikâyeti Kabul Et ve Ceza Uygula</h3>
                  <p>Hedef: {sanctionModalReport.target}</p>
                </div>
                <button type="button" className="sanction-close-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>✕</button>
              </div>
 
              <label htmlFor="sanction-type">Uygulanacak işlem</label>
              <select id="sanction-type" value={sanctionType} onChange={(e) => setSanctionType(e.target.value)} disabled={sanctionSubmitting}>
                <option value="warning">Uyarı</option>
                <option value="1_day">1 gün kısıtlama</option>
                <option value="7_days">7 gün kısıtlama</option>
                <option value="30_days">30 gün kısıtlama</option>
                <option value="1_year">1 yıl kısıtlama</option>
                <option value="permanent">Kalıcı engelleme</option>
              </select>
 
              <label htmlFor="sanction-reason">Ceza gerekçesi</label>
              <textarea id="sanction-reason" rows={4} value={sanctionReason} onChange={(e) => setSanctionReason(e.target.value)} placeholder="Ceza gerekçesini açıklayın..." disabled={sanctionSubmitting} />
 
              <p className="sanction-modal-note">
                {sanctionType === "warning" && "Uyarı kaydedilecek ve üyenin uyarı sayısı bir artırılacak."}
                {sanctionType === "1_day" && "Üyenin etkileşimleri 1 gün boyunca kısıtlanacak."}
                {sanctionType === "7_days" && "Üyenin etkileşimleri 7 gün boyunca kısıtlanacak."}
                {sanctionType === "30_days" && "Üyenin etkileşimleri 30 gün boyunca kısıtlanacak."}
                {sanctionType === "1_year" && "Üyenin etkileşimleri 365 gün boyunca kısıtlanacak."}
                {sanctionType === "permanent" && "Üyenin hesabı kalıcı olarak engellenecek."}
              </p>
 
              <div className="sanction-modal-actions">
                <button type="button" className="sanction-cancel-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>Vazgeç</button>
                <button type="button" className="sanction-submit-btn" onClick={applySanctionToReport} disabled={sanctionSubmitting || !sanctionReason.trim()}>
                  {sanctionSubmitting ? "Uygulanıyor..." : "Cezayı Uygula ve Şikâyeti Kabul Et"}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  };
 
  return isActive ? renderAdminPanel() : null;
}
