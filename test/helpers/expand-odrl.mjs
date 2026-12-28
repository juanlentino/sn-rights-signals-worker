/**
 * A JSON-LD expansion of the policy's own shape, with no JSON-LD library. TERMS
 * lists each name the policy uses and what the two TDMRep contexts
 * (http://www.w3.org/ns/odrl.jsonld and http://www.w3.org/ns/tdmrep.jsonld)
 * make of it: its address, and how a string under it is read ("id" for a
 * reference, "vocab" for a term, none for text). A name that is not here throws.
 * test/fixtures/tdm-policy-odrl.expanded.json is a full processor's output for
 * the same document; the test holds the two equal.
 */
const ODRL = "http://www.w3.org/ns/odrl/2/";
const TDM = "http://www.w3.org/ns/tdmrep#";
const VCARD = "http://www.w3.org/2006/vcard/ns#";

export const TERMS = {
  profile: [`${ODRL}profile`, "id"],
  assigner: [`${ODRL}assigner`, "id"],
  permission: [`${ODRL}permission`, "id"],
  target: [`${ODRL}target`, "id"],
  action: [`${ODRL}action`, "vocab"],
  constraint: [`${ODRL}constraint`, "id"],
  leftOperand: [`${ODRL}leftOperand`, "vocab"],
  operator: [`${ODRL}operator`, "vocab"],
  rightOperand: [`${ODRL}rightOperand`],
  duty: [`${ODRL}duty`, "id"],
  attributedParty: [`${ODRL}attributedParty`, "id"],
  Offer: [`${ODRL}Offer`],
  purpose: [`${ODRL}purpose`],
  eq: [`${ODRL}eq`],
  attribute: [`${ODRL}attribute`],
  "tdm:mine": [`${TDM}mine`],
  "vcard:fn": [`${VCARD}fn`],
  "vcard:hasURL": [`${VCARD}hasURL`],
};

function term(name) {
  if (/^https:\/\//.test(name)) return [name];
  if (!Object.hasOwn(TERMS, name)) throw new Error(`"${name}" is not a term of the two contexts`);
  return TERMS[name];
}

function expandValue(value, kind) {
  if (typeof value === "string") {
    if (kind === "vocab") return { "@id": term(value)[0] };
    return kind === "id" ? { "@id": value } : { "@value": value };
  }
  const out = {};
  for (const [key, v] of Object.entries(value)) {
    if (key === "@context") continue;
    if (key === "uid" || key === "@id") out["@id"] = v;
    else if (key === "@type") out["@type"] = [term(v)[0]];
    else {
      const [address, type] = term(key);
      out[address] = [].concat(v).map((item) => expandValue(item, type));
    }
  }
  return out;
}

export const expandOdrl = (doc) => [expandValue(doc)];
