// Site-wide values. Change a social link here and it updates everywhere on the page.
const SITE = {
  socials: {
    instagram: { name: 'Instagram', label: '@riptides.club', url: 'https://www.instagram.com/riptides.club/?hl=en' },
    threads:   { name: 'Threads',   label: 'Threads',        url: 'https://www.threads.com/@riptides.club' },
    facebook:  { name: 'Facebook',  label: 'Facebook group', url: 'https://www.facebook.com/groups/3732742336959580/members' },
    discord:   { name: 'Discord',   label: 'Discord',        url: 'https://discord.gg/vNhhw5Wjge' },
  },
};

(() => {
  const iconBase = new URL('../assets/icons/', document.currentScript.src);

  // Set up one social link: an existing <a>, or a new one.
  function socialLink(key, a = document.createElement('a')) {
    a.href = SITE.socials[key].url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  function icon(key, size) {
    const img = new Image(size, size);
    img.alt = '';
    img.src = new URL(`${key}.svg`, iconBase);
    return img;
  }

  const navIcons = document.getElementById('nav-socials');
  const contactButtons = document.getElementById('contact-socials');
  for (const [key, { name, label }] of Object.entries(SITE.socials)) {
    const navLink = socialLink(key);
    navLink.className = 'social';
    navLink.setAttribute('aria-label', `Riptides on ${name}`);
    navLink.append(icon(key, 20));
    navIcons.append(navLink);

    if (!contactButtons) continue;   // only the home page has the Contact section
    const button = socialLink(key);
    button.className = 'btn';
    button.append(icon(key, 18), label);
    contactButtons.append(button);
  }

  // Links written in the HTML, e.g. <a data-social="instagram">.
  document.querySelectorAll('a[data-social]').forEach(a => socialLink(a.dataset.social, a));
})();
