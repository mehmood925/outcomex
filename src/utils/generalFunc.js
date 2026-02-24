function deepCopy(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  const copy = Array.isArray(obj) ? [] : {};

  Object.keys(obj).forEach((key) => {
    copy[key] = deepCopy(obj[key]);
  });

  return copy;
}

function extractSubdomainAndDomain(urlString) {
  const parsedUrl = new URL(urlString);
  const hostnameParts = parsedUrl.hostname.split('.');

  let subdomain = null;
  let domain = null;

  // Extracting subdomain and domain
  if (hostnameParts.length >= 3) {
    // Check if the subdomain contains a dash
    const subdomainParts = hostnameParts[0].split('-');
    subdomain =
      subdomainParts.length > 1 ? subdomainParts[0] : hostnameParts[0];
    domain = hostnameParts.slice(1).join('.');
    domain = domain.replace('.com', '');
  } else if (hostnameParts.length === 2) {
    domain = hostnameParts.join('.');
    // Remove ".com" from the domain
    domain = domain.replace('.com', '');
  }

  return { subdomain, domain };
}

module.exports = { deepCopy, extractSubdomainAndDomain };
