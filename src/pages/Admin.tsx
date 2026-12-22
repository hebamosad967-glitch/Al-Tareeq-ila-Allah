import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { getAdminKey, setAdminKey } from "@/lib/admin-key";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import QuestionsTab from "./admin/QuestionsTab";
import VisionsTab from "./admin/VisionsTab";
import GuideTab from "./admin/GuideTab";
import MediaTab from "./admin/MediaTab";
import { ghostBtn, goldBtn, inputCls } from "./admin/ui";

const TAB_CLS =
  "min-h-[44px] px-4 rounded-full text-sm text-white/70 border border-transparent data-[state=active]:bg-[#e8c97a] data-[state=active]:text-[#101a3f] data-[state=active]:font-semibold data-[state=active]:shadow-none dark:data-[state=active]:bg-[#e8c97a] dark:data-[state=active]:text-[#101a3f] dark:data-[state=active]:border-transparent whitespace-nowrap";

/** لوحة هبة: الرد على الأسئلة والرؤى، ونشر رؤى الدليل، وإدارة المعرض */
export default function Admin() {
  const utils = trpc.useUtils();
  const qc = useQueryClient();
  const [key, setKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function login(k: string, silent = false) {
    setChecking(true);
    setError("");
    setAdminKey(k);
    try {
      await utils.client.admin.verify.query();
      setAuthed(true);
    } catch (e) {
      setAdminKey("");
      if (!silent) setError(e instanceof Error ? e.message : "تعذّر الدخول");
    } finally {
      setChecking(false);
    }
  }

  // لو في مفتاح محفوظ في نفس التبويب نتحقق منه تلقائياً مرة واحدة
  useEffect(() => {
    const saved = getAdminKey();
    if (saved) void login(saved, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => {
    setAdminKey("");
    setAuthed(false);
    setKey("");
    qc.clear();
  };

  /** أي خطأ صلاحيات من تبويب يرجّع لصفحة الدخول */
  const onAuthError = (e: unknown) => {
    const code = (e as { data?: { code?: string } })?.data?.code;
    if (code === "UNAUTHORIZED") {
      logout();
      setError("انتهت الجلسة أو المفتاح غير صحيح");
    }
  };

  return (
    <div
      className="min-h-screen text-white px-4 sm:px-5 py-16 sm:py-20"
      style={{ background: "#070b1d" }}
    >
      <div className="mx-auto max-w-4xl">
        <h1 className="font-display text-3xl sm:text-4xl text-[#f4e3b8] text-center">
          لوحة هبة
        </h1>
        <p className="mt-3 text-center text-white/50 text-sm">
          الردود الشخصية، رؤى دليل الطريق، ومعرض الصور والفيديوهات.
        </p>

        {!authed ? (
          <form
            onSubmit={e => {
              e.preventDefault();
              if (key.trim()) void login(key.trim());
            }}
            className="mt-10 mx-auto max-w-md space-y-3"
          >
            <input
              type="password"
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder="المفتاح الخاص"
              autoComplete="current-password"
              className={`${inputCls} rounded-full px-5 min-h-[48px]`}
            />
            {error && (
              <p className="text-center text-red-300 text-sm">{error}</p>
            )}
            <button
              disabled={checking || !key.trim()}
              className={`${goldBtn} w-full min-h-[48px]`}
            >
              {checking ? "جارٍ التحقق…" : "دخول"}
            </button>
          </form>
        ) : (
          <div className="mt-8">
            <div className="flex justify-between items-center gap-2 mb-5">
              <Link
                to="/"
                className="text-white/45 hover:text-[#e8c97a] text-sm min-h-[44px] inline-flex items-center"
              >
                ← الموقع
              </Link>
              <button onClick={logout} className={ghostBtn}>
                تسجيل الخروج
              </button>
            </div>

            <Tabs defaultValue="questions" dir="rtl" className="gap-6">
              <div className="overflow-x-auto no-scrollbar">
                <TabsList className="h-auto bg-white/5 border border-white/10 rounded-full p-1 gap-1">
                  <TabsTrigger value="questions" className={TAB_CLS}>
                    الأسئلة الواردة
                  </TabsTrigger>
                  <TabsTrigger value="visions" className={TAB_CLS}>
                    رؤى الزوار
                  </TabsTrigger>
                  <TabsTrigger value="guide" className={TAB_CLS}>
                    رؤى دليل الطريق
                  </TabsTrigger>
                  <TabsTrigger value="media" className={TAB_CLS}>
                    معرض الصور والفيديو
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="questions">
                <QuestionsTab onAuthError={onAuthError} />
              </TabsContent>
              <TabsContent value="visions">
                <VisionsTab onAuthError={onAuthError} />
              </TabsContent>
              <TabsContent value="guide">
                <GuideTab onAuthError={onAuthError} />
              </TabsContent>
              <TabsContent value="media">
                <MediaTab onAuthError={onAuthError} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
