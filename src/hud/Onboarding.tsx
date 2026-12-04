import { Logo } from "@/hud/Logo";
import { Check, Copy, ExternalLink, Globe, Heart, Mail, Moon, Monitor, Sun, Volume2 } from "lucide-react";
import { useState } from "react";
import { AUTHOR, copyText, openExternal } from "@/lib/about";
import { useT } from "@/lib/i18n";
import { applyTheme } from "@/lib/theme";
import { sound } from "@/lib/sound";
import { useApp } from "@/store/app";
import { useSettings, type Mode } from "@/store/settings";

/** O logotipo do GitHub (o lucide não tem marcas). */
function Github({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

/** Uma linha de contato com abrir e copiar. */
export function ContactRow({ icon: Icon, label, value, url }: { icon: (p: { size?: number }) => React.ReactNode; label: string; value: string; url?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="contact">
      <Icon size={18} />
      <span className="cinfo">
        <small>{label}</small>
        <b>{value}</b>
      </span>
      {url && (
        <button className="btn small" onClick={() => void openExternal(url)}>
          <ExternalLink size={13} /> {t("contact.open")}
        </button>
      )}
      <button
        className="btn small"
        onClick={() => {
          void copyText(value).then((ok) => {
            setCopied(ok);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t("contact.copied") : t("contact.copy")}
      </button>
    </div>
  );
}

export function Contacts() {
  const t = useT();
  return (
    <div className="contacts">
      <ContactRow icon={Github} label={t("contact.github")} value={AUTHOR.github} url={AUTHOR.githubUrl} />
      <ContactRow icon={Globe} label={t("contact.portfolio")} value={AUTHOR.portfolio} url={AUTHOR.portfolioUrl} />
      <ContactRow icon={Mail} label={t("contact.email")} value={AUTHOR.email} url={`mailto:${AUTHOR.email}`} />
    </div>
  );
}

/** Apoio ao projeto: a chave Pix do autor, com botão de copiar. */
export function PixSupport() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="support">
      <p className="dim">{t("support.text")}</p>
      <div className="pix-box">
        <img className="pix-qr" src="/pix-qr.svg" alt={t("support.qr")} width={160} height={160} />
        <div className="pix-side">
          <p className="dim">{t("support.scan")}</p>
          <button
            className="btn small"
            onClick={() => {
              void copyText(AUTHOR.pixCode).then((ok) => {
                setCopied(ok);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t("contact.copied") : t("support.copyCode")}
          </button>
        </div>
      </div>
      <ContactRow icon={Heart} label={t("support.pix")} value={AUTHOR.pix} />
    </div>
  );
}

/** Mini janela só para mostrar o tema; as cores são fixas de propósito (não seguem o tema atual). */
function ThemePreview({ kind }: { kind: "light" | "dark" | "system" }) {
  const dark = kind === "dark";
  return (
    <span className={`tp ${dark ? "dark" : "light"} ${kind === "system" ? "split" : ""}`} aria-hidden>
      <i className="tp-bar" />
      <i className="tp-side" />
      <i className="tp-ed">
        <b /> <b /> <b />
      </i>
    </span>
  );
}

/** Primeiros passos: aparência e sons, depois quem fez o app. Aparece uma vez, dentro do próprio app. */
export function Onboarding() {
  const t = useT();
  const st = useSettings();
  const [step, setStep] = useState(0);
  const pick = (m: Mode) => {
    st.set({ mode: m });
    applyTheme();
  };
  const finish = () => {
    st.set({ onboarded: true });
    if (st.sound) sound.granted();
    if (st.showWelcome) useApp.getState().set({ welcomeOpen: true });
  };
  const modes: [Mode, string, typeof Sun][] = [
    ["light", t("onb.light"), Sun],
    ["dark", t("onb.dark"), Moon],
    ["system", t("onb.system"), Monitor],
  ];
  return (
    <div className="modal-back onboarding" role="dialog" aria-modal="true" aria-label={t("onb.welcome")}>
      <div className="modal panel wide">
        <div className="onb-head">
          <Logo />
          <div>
            <h2>{step === 0 ? t("onb.welcome") : t("onb.meet")}</h2>
            <p>{step === 0 ? t("onb.look") : t("onb.meetSub")}</p>
          </div>
        </div>
        <div className="modal-body">
          {step === 0 ? (
            <>
              <div className="themes" role="radiogroup" aria-label={t("set.mode")}>
                {modes.map(([m, label, Icon]) => (
                  <button key={m} role="radio" aria-checked={st.mode === m} className={`themecard ${st.mode === m ? "on" : ""}`} data-mode={m} onClick={() => pick(m)}>
                    <ThemePreview kind={m} />
                    <span>
                      <Icon size={14} /> {label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="soundrow">
                <Volume2 size={20} />
                <span className="cinfo">
                  <b>{t("onb.sound")}</b>
                  <small>{t("onb.soundSub")}</small>
                </span>
                <input
                  className="volslider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={st.volume}
                  disabled={!st.sound}
                  aria-label={t("set.volume")}
                  title={`${t("set.volume")}: ${st.volume}%`}
                  onChange={(e) => st.set({ volume: Number(e.target.value) })}
                  onPointerUp={() => sound.preview()}
                  onKeyUp={() => sound.preview()}
                />
                <button className="btn small" onClick={() => sound.preview()}>
                  {t("onb.soundTry")}
                </button>
                <label className="check" style={{ margin: 0 }}>
                  <input
                    type="checkbox"
                    aria-label={t("onb.sound")}
                    checked={st.sound}
                    onChange={(e) => {
                      st.set({ sound: e.target.checked });
                      if (e.target.checked) sound.preview();
                    }}
                  />
                </label>
              </div>
            </>
          ) : (
            <div className="meet">
              <span className="photo"><img className="onb-photo" src={AUTHOR.photo} alt={AUTHOR.name} /></span>
              <div>
                <h3>{AUTHOR.name}</h3>
                <p className="dim">{t("onb.role")}</p>
                <Contacts />
              </div>
            </div>
          )}
        </div>
        <div className="onb-foot">
          <span className="dots" aria-label={t("onb.step", { n: step + 1 })}>
            <i className={step === 0 ? "on" : ""} />
            <i className={step === 1 ? "on" : ""} />
          </span>
          <span className="spacer" />
          {step === 1 && (
            <button className="btn" onClick={() => setStep(0)}>
              {t("onb.back")}
            </button>
          )}
          {step === 0 ? (
            <button className="btn primary" onClick={() => setStep(1)}>
              {t("onb.next")}
            </button>
          ) : (
            <button className="btn primary" onClick={finish}>
              {t("onb.start")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
