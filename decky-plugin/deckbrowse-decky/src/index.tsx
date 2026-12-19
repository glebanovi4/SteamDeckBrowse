import { useEffect, useState } from "react";
import {
  ButtonItem,
  Navigation,
  PanelSection,
  PanelSectionRow,
  definePlugin,
  staticClasses,
} from "@decky/ui";
import { callable } from "@decky/api";
import { FaGlobe, FaEnvelope, FaTag, FaStar } from "react-icons/fa";

interface SteamGame {
  id: number;
  name: string;
  discountPercent: number;
  originalPrice: string;
  finalPrice: string;
  storeUrl: string;
}

interface MailItem {
  id: string;
  fromName: string;
  subject: string;
  body: string;
  read: boolean;
}

const getSteamFeed = callable<[cc?: string, lang?: string], { specials: SteamGame[]; newReleases: SteamGame[] }>(
  "get_steam_feed",
);
const getMailMessages = callable<[], MailItem[]>("get_mail_messages");

type PluginTab = "deals" | "new" | "mail";

function DeckBrowsePanel() {
  const [tab, setTab] = useState<PluginTab>("deals");
  const [deals, setDeals] = useState<SteamGame[]>([]);
  const [newReleases, setNewReleases] = useState<SteamGame[]>([]);
  const [messages, setMessages] = useState<MailItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([getSteamFeed("KZ", "russian"), getMailMessages()])
      .then(([feed, mail]) => {
        if (!mounted) return;
        setDeals(feed.specials || []);
        setNewReleases(feed.newReleases || []);
        setMessages(mail || []);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <PanelSection title="DeckBrowse">
      <PanelSectionRow>
        <div style={{ display: "flex", gap: "6px", width: "100%" }}>
          <ButtonItem layout="below" onClick={() => setTab("deals")}>
            <FaTag /> Скидки
          </ButtonItem>
          <ButtonItem layout="below" onClick={() => setTab("new")}>
            <FaStar /> Новинки
          </ButtonItem>
          <ButtonItem layout="below" onClick={() => setTab("mail")}>
            <FaEnvelope /> Почта
          </ButtonItem>
        </div>
      </PanelSectionRow>

      {loading && (
        <PanelSectionRow>
          <div>Загрузка данных…</div>
        </PanelSectionRow>
      )}

      {!loading &&
        tab === "deals" &&
        deals.map((game) => (
          <PanelSectionRow key={game.id}>
            <ButtonItem
              layout="below"
              label={game.name}
              description={
                game.discountPercent > 0
                  ? `-${game.discountPercent}% · ${game.finalPrice} (было ${game.originalPrice})`
                  : game.finalPrice
              }
              onClick={() => Navigation.NavigateToExternalWeb(game.storeUrl)}
            >
              Открыть в Steam
            </ButtonItem>
          </PanelSectionRow>
        ))}

      {!loading &&
        tab === "new" &&
        newReleases.map((game) => (
          <PanelSectionRow key={game.id}>
            <ButtonItem
              layout="below"
              label={game.name}
              description={game.finalPrice}
              onClick={() => Navigation.NavigateToExternalWeb(game.storeUrl)}
            >
              Открыть в Steam
            </ButtonItem>
          </PanelSectionRow>
        ))}

      {!loading &&
        tab === "mail" &&
        messages.map((msg) => (
          <PanelSectionRow key={msg.id}>
            <div style={{ padding: "4px 0" }}>
              <div style={{ fontSize: "12px", color: "#00D4FF", fontWeight: 600 }}>
                {msg.fromName}
              </div>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#FFFFFF" }}>
                {msg.subject}
              </div>
              <div style={{ fontSize: "11px", opacity: 0.8 }}>{msg.body}</div>
            </div>
          </PanelSectionRow>
        ))}
    </PanelSection>
  );
}

export default definePlugin(() => ({
  name: "DeckBrowse",
  titleView: <div className={staticClasses.Title}>DeckBrowse</div>,
  content: <DeckBrowsePanel />,
  icon: <FaGlobe />,
}));
