<script setup lang="ts">
import { onMounted } from "vue";
import NewsletterSignup from "./components/NewsletterSignup.vue";
import { useFestivalStore } from "./stores/festival";
const festival = useFestivalStore();
onMounted(() => festival.load());
const socialLinks = [
  {
    label: "Instagram",
    url: import.meta.env.VITE_INSTAGRAM_URL,
    domain: "instagram.com",
  },
  {
    label: "Facebook",
    url: import.meta.env.VITE_FACEBOOK_URL,
    domain: "facebook.com",
  },
].filter((link) => {
  try {
    const url = new URL(link.url);
    return (
      url.protocol === "https:" &&
      (url.hostname === link.domain || url.hostname === `www.${link.domain}`)
    );
  } catch {
    return false;
  }
});
</script>
<template>
  <a class="skip-link" href="#main">Aller au contenu</a>
  <div class="site">
    <nav class="navigation" aria-label="Navigation principale">
      <RouterLink class="wordmark" to="/" aria-label="Eskatonfest, accueil"
        >ESKATON<span>FEST</span
        ><span class="wordmark-star" aria-hidden="true">✦</span></RouterLink
      >
      <div class="navigation__links">
        <RouterLink to="/#programme">Programme</RouterLink
        ><RouterLink to="/#festival">Affiche</RouterLink
        ><RouterLink to="/#infos">Infos pratiques</RouterLink>
      </div>
      <RouterLink class="nav-ticket" to="/billetterie"
        >Billetterie</RouterLink
      >
    </nav>
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
    <NewsletterSignup />
    <footer class="footer">
      <div class="footer-main">
        <RouterLink class="wordmark" to="/">ESKATON<span>FEST</span></RouterLink>
      </div>
      <div v-if="socialLinks.length" class="footer-socials">
        <a
          v-for="link in socialLinks"
          :key="link.label"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          >{{ link.label }} ↗</a
        >
      </div>
      <div class="footer-bottom">
        <p>© {{ new Date().getFullYear() }} Eskatonfest</p>
        <RouterLink to="/billetterie">Réserver</RouterLink
        ><RouterLink to="/#infos">Informations pratiques</RouterLink
        ><RouterLink to="/">Retour en haut ↑</RouterLink>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.nav-ticket.router-link-active {
  background: #cabf831a;
}

.footer-socials {
  display: flex;
  gap: 24px;
  padding-bottom: 24px;
  font-size: 13px;
}
.skip-link {
  position: fixed;
  top: -80px;
  left: 16px;
  background: var(--neutral-a-100);
  color: #111;
  padding: 12px;
  z-index: 30;
}
.skip-link:focus {
  top: 12px;
}
.navigation {
  min-height: 78px;
  padding: 16px max(28px, calc((100vw - 1120px) / 2));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
  border-bottom: 1px solid #cabf8324;
  background: #0b1118f5;
  position: sticky;
  top: 0;
  z-index: 10;
}
.wordmark {
  font-family: var(--font-heading);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-decoration: none;
  white-space: nowrap;
  font-size: 17px;
}
.wordmark > span {
  color: var(--gold-400);
}
.wordmark-star {
  margin-left: 14px;
}
.navigation__links {
  display: flex;
  gap: 28px;
}
.navigation__links a {
  text-decoration: none;
  color: var(--neutral-a-300);
  font-size: 12px;
}
.navigation__links a:hover {
  color: var(--gold-300);
}
.nav-ticket {
  text-decoration: none;
  border: 1px solid #cabf8370;
  padding: 9px 16px;
  font-size: 12px;
  color: var(--gold-300);
  white-space: nowrap;
}
.nav-ticket span {
  margin-left: 20px;
}
.footer {
  max-width: 1200px;
  margin: auto;
  padding: 45px 40px 24px;
}
.footer-main {
  display: flex;
  gap: 24px;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 32px;
}
.footer-main p {
  color: var(--neutral-a-400);
  font-family: var(--font-heading);
  font-style: italic;
  font-size: 12px;
  margin: 0;
}
.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  border-top: 1px solid #cabf8324;
  padding-top: 24px;
  font-size: 10px;
  color: var(--neutral-a-400);
}
.footer-bottom p {
  margin: 0 auto 0 0;
}
.footer-bottom a {
  text-decoration: none;
}
@media (max-width: 900px) {
  .navigation {
    padding-inline: 24px;
    gap: 16px;
  }
  .navigation__links {
    gap: 16px;
  }
  .wordmark-star {
    display: none;
  }
}
@media (max-width: 640px) {
  .navigation {
    flex-wrap: wrap;
    padding: 12px 16px;
    gap: 10px;
  }
  .wordmark {
    font-size: 15px;
  }
  .navigation__links {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }
  .navigation__links a {
    font-size: 11px;
  }
  .nav-ticket {
    padding: 6px 12px;
    font-size: 11px;
  }
  .nav-ticket span {
    margin-left: 10px;
  }
  .footer {
    padding: 32px 20px 24px;
  }
  .footer-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .footer-bottom {
    gap: 14px;
  }
  .footer-bottom p {
    width: 100%;
  }
}
</style>
