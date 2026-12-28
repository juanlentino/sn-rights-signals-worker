import { POLICY_VERSION, TDM_POLICY_URL } from "./constants.mjs";
import { POLICY_1_3_HTML, POLICY_1_3_JSON } from "./tdm-policy-1.3.mjs";
import { TDM_POLICY_ODRL_JSON } from "./tdm-policy-odrl.mjs";
import { tdmPolicyHtml } from "./tdm-policy-page.mjs";

// What each policy address serves: /tdm-policy/ and the permanent addresses,
// /tdm-policy/<version>. The version in force is rendered from the current text;
// a replaced version is a fixed copy of the bytes it was served as.
//
// A permanent page is its own canonical, in the form its ODRL uid already names.
// It carries no script tag: the tag's hash changes with each bridge release and
// would change a page whose point is to stay the same.

/** The saved page without its script tag, with its own canonical and a line naming the version in force. */
function fixedCopy(html, version) {
  return html
    .replace(/<script type="module"[^>]*><\/script>\n/, "")
    .replace(`<link rel="canonical" href="${TDM_POLICY_URL}">`, `<link rel="canonical" href="${TDM_POLICY_URL}${version}">`)
    .replace(
      /<p class="meta">.*<\/p>\n/,
      (meta) =>
        `${meta}\n<p>This is a fixed copy of version ${version}. The current version is <a href="${TDM_POLICY_URL}">${POLICY_VERSION}</a>.</p>\n`,
    );
}

const FIXED = {
  "1.3": { html: fixedCopy(POLICY_1_3_HTML, "1.3"), json: POLICY_1_3_JSON },
};

/** @param {string} version What policyPathVersion() returned: "" or a permanent version. */
export function policyDocument(version) {
  if (version === "") return { html: tdmPolicyHtml(), json: TDM_POLICY_ODRL_JSON };
  if (version === POLICY_VERSION) return { html: tdmPolicyHtml({ permanent: true }), json: TDM_POLICY_ODRL_JSON };
  return FIXED[version];
}
