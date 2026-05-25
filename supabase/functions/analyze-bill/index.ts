import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Common ICD-10 diagnosis codes with descriptions
const ICD10_CODES: Record<string, { description: string; category: string }> = {
  "A00": { description: "Cholera", category: "Infectious diseases" },
  "A09": { description: "Other gastroenteritis and colitis", category: "Infectious diseases" },
  "B20": { description: "Human immunodeficiency virus [HIV] disease", category: "Infectious diseases" },
  "C34": { description: "Malignant neoplasm of bronchus and lung", category: "Neoplasms" },
  "C50": { description: "Malignant neoplasm of breast", category: "Neoplasms" },
  "D50": { description: "Iron deficiency anemia", category: "Blood diseases" },
  "E11": { description: "Type 2 diabetes mellitus", category: "Endocrine diseases" },
  "E10": { description: "Type 1 diabetes mellitus", category: "Endocrine diseases" },
  "E66": { description: "Obesity", category: "Endocrine diseases" },
  "F32": { description: "Major depressive disorder, single episode", category: "Mental disorders" },
  "F41": { description: "Other anxiety disorders", category: "Mental disorders" },
  "G43": { description: "Migraine", category: "Nervous system" },
  "G89": { description: "Pain, not elsewhere classified", category: "Nervous system" },
  "H66": { description: "Suppurative and unspecified otitis media", category: "Ear diseases" },
  "I10": { description: "Essential (primary) hypertension", category: "Circulatory system" },
  "I25": { description: "Chronic ischemic heart disease", category: "Circulatory system" },
  "I48": { description: "Atrial fibrillation and flutter", category: "Circulatory system" },
  "I50": { description: "Heart failure", category: "Circulatory system" },
  "I63": { description: "Cerebral infarction", category: "Circulatory system" },
  "J00": { description: "Acute nasopharyngitis [common cold]", category: "Respiratory system" },
  "J06": { description: "Acute upper respiratory infections", category: "Respiratory system" },
  "J18": { description: "Pneumonia, unspecified organism", category: "Respiratory system" },
  "J44": { description: "Other chronic obstructive pulmonary disease", category: "Respiratory system" },
  "J45": { description: "Asthma", category: "Respiratory system" },
  "K21": { description: "Gastro-esophageal reflux disease", category: "Digestive system" },
  "K29": { description: "Gastritis and duodenitis", category: "Digestive system" },
  "K40": { description: "Inguinal hernia", category: "Digestive system" },
  "K92": { description: "Other diseases of digestive system", category: "Digestive system" },
  "L03": { description: "Cellulitis and acute lymphangitis", category: "Skin diseases" },
  "M10": { description: "Gout", category: "Musculoskeletal" },
  "M17": { description: "Gonarthrosis [arthrosis of knee]", category: "Musculoskeletal" },
  "M54": { description: "Dorsalgia", category: "Musculoskeletal" },
  "N18": { description: "Chronic kidney disease", category: "Genitourinary" },
  "N39": { description: "Other disorders of urinary system", category: "Genitourinary" },
  "N40": { description: "Benign prostatic hyperplasia", category: "Genitourinary" },
  "O80": { description: "Encounter for full-term uncomplicated delivery", category: "Pregnancy" },
  "R05": { description: "Cough", category: "Symptoms" },
  "R07": { description: "Pain in throat and chest", category: "Symptoms" },
  "R10": { description: "Abdominal and pelvic pain", category: "Symptoms" },
  "R50": { description: "Fever of other and unknown origin", category: "Symptoms" },
  "R51": { description: "Headache", category: "Symptoms" },
  "S00": { description: "Superficial injury of head", category: "Injuries" },
  "S52": { description: "Fracture of forearm", category: "Injuries" },
  "S72": { description: "Fracture of femur", category: "Injuries" },
  "T14": { description: "Injury of unspecified body region", category: "Injuries" },
  "Z00": { description: "Encounter for general examination", category: "Encounters" },
  "Z12": { description: "Encounter for screening examination", category: "Encounters" },
  "Z23": { description: "Encounter for immunization", category: "Encounters" },
};

// Common CPT procedure codes with descriptions and typical cost ranges
const CPT_CODES: Record<string, { description: string; category: string; avgCost: [number, number]; notes: string }> = {
  "99201": { description: "Office visit, new patient, straightforward", category: "E&M", avgCost: [75, 150], notes: "Level 1 new patient visit" },
  "99202": { description: "Office visit, new patient, low complexity", category: "E&M", avgCost: [100, 200], notes: "Level 2 new patient visit" },
  "99203": { description: "Office visit, new patient, moderate complexity", category: "E&M", avgCost: [150, 280], notes: "Level 3 new patient visit" },
  "99204": { description: "Office visit, new patient, moderate-high complexity", category: "E&M", avgCost: [200, 380], notes: "Level 4 new patient visit" },
  "99205": { description: "Office visit, new patient, high complexity", category: "E&M", avgCost: [250, 450], notes: "Level 5 new patient visit" },
  "99211": { description: "Office visit, established patient, minimal", category: "E&M", avgCost: [30, 75], notes: "Level 1 established visit - nurse visit" },
  "99212": { description: "Office visit, established patient, straightforward", category: "E&M", avgCost: [70, 130], notes: "Level 2 established visit" },
  "99213": { description: "Office visit, established patient, low complexity", category: "E&M", avgCost: [100, 180], notes: "Level 3 established visit - most common" },
  "99214": { description: "Office visit, established patient, moderate complexity", category: "E&M", avgCost: [150, 280], notes: "Level 4 established visit" },
  "99215": { description: "Office visit, established patient, high complexity", category: "E&M", avgCost: [200, 380], notes: "Level 5 established visit" },
  "99221": { description: "Initial hospital care, low complexity", category: "Hospital", avgCost: [200, 400], notes: "Day 1 hospital admission" },
  "99222": { description: "Initial hospital care, moderate complexity", category: "Hospital", avgCost: [300, 600], notes: "Day 1 hospital admission" },
  "99223": { description: "Initial hospital care, high complexity", category: "Hospital", avgCost: [400, 800], notes: "Day 1 hospital admission" },
  "99231": { description: "Subsequent hospital care, low complexity", category: "Hospital", avgCost: [100, 200], notes: "Follow-up hospital day" },
  "99232": { description: "Subsequent hospital care, moderate complexity", category: "Hospital", avgCost: [150, 300], notes: "Follow-up hospital day" },
  "99233": { description: "Subsequent hospital care, high complexity", category: "Hospital", avgCost: [200, 400], notes: "Follow-up hospital day" },
  "99281": { description: "Emergency dept visit, minimal", category: "ED", avgCost: [150, 300], notes: "Level 1 ED visit" },
  "99282": { description: "Emergency dept visit, low complexity", category: "ED", avgCost: [250, 500], notes: "Level 2 ED visit" },
  "99283": { description: "Emergency dept visit, moderate complexity", category: "ED", avgCost: [400, 800], notes: "Level 3 ED visit" },
  "99284": { description: "Emergency dept visit, moderate-high complexity", category: "ED", avgCost: [700, 1400], notes: "Level 4 ED visit" },
  "99285": { description: "Emergency dept visit, high complexity", category: "ED", avgCost: [1000, 2500], notes: "Level 5 ED visit" },
  "10060": { description: "Incision and drainage of abscess, simple", category: "Surgery", avgCost: [200, 600], notes: "Minor surgical procedure" },
  "10061": { description: "Incision and drainage of abscess, complex", category: "Surgery", avgCost: [400, 1200], notes: "Minor surgical procedure" },
  "10120": { description: "Incision and removal of foreign body, simple", category: "Surgery", avgCost: [200, 600], notes: "" },
  "11100": { description: "Biopsy of skin lesion, single", category: "Surgery", avgCost: [150, 500], notes: "" },
  "12001": { description: "Simple repair of superficial wounds, 2.5 cm or less", category: "Surgery", avgCost: [150, 400], notes: "Stitches/sutures" },
  "20610": { description: "Aspiration and/or injection of large joint", category: "Surgery", avgCost: [200, 600], notes: "Joint injection" },
  "27447": { description: "Total knee arthroplasty", category: "Surgery", avgCost: [15000, 35000], notes: "Knee replacement surgery" },
  "27130": { description: "Total hip arthroplasty", category: "Surgery", avgCost: [15000, 35000], notes: "Hip replacement surgery" },
  "29881": { description: "Arthroscopy, knee, surgical", category: "Surgery", avgCost: [5000, 12000], notes: "Knee arthroscopy" },
  "33533": { description: "Coronary artery bypass graft (arterial)", category: "Surgery", avgCost: [50000, 150000], notes: "Open heart surgery" },
  "43239": { description: "Upper GI endoscopy with biopsy", category: "Endoscopy", avgCost: [1500, 4000], notes: "Endoscopy procedure" },
  "45378": { description: "Colonoscopy, diagnostic", category: "Endoscopy", avgCost: [1500, 4000], notes: "Screening colonoscopy" },
  "45380": { description: "Colonoscopy with biopsy", category: "Endoscopy", avgCost: [2000, 5000], notes: "" },
  "47562": { description: "Laparoscopic cholecystectomy", category: "Surgery", avgCost: [8000, 20000], notes: "Gallbladder removal" },
  "49505": { description: "Inguinal hernia repair, initial, age 5 or over", category: "Surgery", avgCost: [5000, 15000], notes: "" },
  "51700": { description: "Bladder irrigation, simple", category: "Urology", avgCost: [200, 600], notes: "" },
  "52000": { description: "Cystourethroscopy", category: "Urology", avgCost: [800, 2500], notes: "Bladder scope" },
  "58661": { description: "Laparoscopy with removal of adnexal structures", category: "Surgery", avgCost: [5000, 15000], notes: "" },
  "59400": { description: "Routine obstetric care including antepartum care", category: "OB", avgCost: [3000, 8000], notes: "Global OB package" },
  "59510": { description: "Routine obstetric care, cesarean delivery", category: "OB", avgCost: [4000, 10000], notes: "" },
  "62323": { description: "Injection(s), lumbar/sacral epidural", category: "Pain Mgmt", avgCost: [1000, 3000], notes: "Epidural steroid injection" },
  "64483": { description: "Injection, anesthetic agent, lumbar transforaminal", category: "Pain Mgmt", avgCost: [800, 2500], notes: "" },
  "70450": { description: "CT scan of head/brain without contrast", category: "Radiology", avgCost: [500, 2500], notes: "" },
  "70553": { description: "MRI of brain with and without contrast", category: "Radiology", avgCost: [1500, 5000], notes: "" },
  "71046": { description: "Chest X-ray, 2 views", category: "Radiology", avgCost: [100, 500], notes: "" },
  "71250": { description: "CT thorax without contrast", category: "Radiology", avgCost: [600, 3000], notes: "" },
  "72148": { description: "MRI lumbar spine without contrast", category: "Radiology", avgCost: [1000, 4000], notes: "" },
  "73721": { description: "MRI of joint of lower extremity without contrast", category: "Radiology", avgCost: [1000, 4000], notes: "Knee/ankle/hip MRI" },
  "74177": { description: "CT abdomen and pelvis with contrast", category: "Radiology", avgCost: [800, 4000], notes: "" },
  "74183": { description: "MRI abdomen without and with contrast", category: "Radiology", avgCost: [1500, 5000], notes: "" },
  "76700": { description: "Ultrasound, abdominal, real time", category: "Radiology", avgCost: [200, 800], notes: "" },
  "76805": { description: "Ultrasound, pregnant uterus, real time", category: "Radiology", avgCost: [200, 800], notes: "OB ultrasound" },
  "80048": { description: "Basic metabolic panel", category: "Lab", avgCost: [50, 200], notes: "Common blood test" },
  "80053": { description: "Comprehensive metabolic panel", category: "Lab", avgCost: [60, 250], notes: "Common blood test" },
  "80061": { description: "Lipid panel", category: "Lab", avgCost: [50, 200], notes: "" },
  "83036": { description: "Hemoglobin A1c", category: "Lab", avgCost: [30, 120], notes: "Diabetes monitoring" },
  "85025": { description: "Complete blood count (CBC)", category: "Lab", avgCost: [30, 150], notes: "Common blood test" },
  "85027": { description: "Complete blood count, automated", category: "Lab", avgCost: [30, 150], notes: "" },
  "86592": { description: "Syphilis test, qualitative", category: "Lab", avgCost: [20, 80], notes: "" },
  "87086": { description: "Culture, urine", category: "Lab", avgCost: [50, 200], notes: "UTI culture" },
  "87880": { description: "Strep A rapid test", category: "Lab", avgCost: [30, 100], notes: "" },
  "93000": { description: "Electrocardiogram, routine", category: "Cardiology", avgCost: [50, 300], notes: "EKG/ECG" },
  "93306": { description: "Echocardiography, transthoracic", category: "Cardiology", avgCost: [1000, 4000], notes: "Heart ultrasound" },
  "93880": { description: "Duplex scan of extracranial arteries", category: "Vascular", avgCost: [500, 2000], notes: "Carotid ultrasound" },
  "94760": { description: "Noninvasive ear or pulse oximetry", category: "Pulmonary", avgCost: [20, 100], notes: "Oxygen level check" },
  "96372": { description: "Therapeutic injection, subcutaneous or intramuscular", category: "Injections", avgCost: [30, 150], notes: "Shot/injection administration" },
  "97110": { description: "Therapeutic exercises, each 15 minutes", category: "Therapy", avgCost: [50, 200], notes: "Physical therapy" },
  "97140": { description: "Manual therapy techniques, each 15 minutes", category: "Therapy", avgCost: [50, 200], notes: "Physical therapy" },
  "97530": { description: "Therapeutic activities, each 15 minutes", category: "Therapy", avgCost: [50, 200], notes: "" },
  "99100": { description: "Anesthesia for patient of extreme age", category: "Anesthesia", avgCost: [200, 800], notes: "Anesthesia modifier" },
  "00100": { description: "Anesthesia for procedures on integumentary system", category: "Anesthesia", avgCost: [300, 1200], notes: "" },
  "00400": { description: "Anesthesia for procedures on integumentary system extremities", category: "Anesthesia", avgCost: [300, 1200], notes: "" },
};

// Known problematic billing patterns
const BILLING_RED_FLAGS = [
  {
    id: "upcoding",
    name: "Potential Upcoding",
    description: "A higher-complexity E&M code billed for what appears to be a routine visit",
    affectedCodes: ["99205", "99215", "99223", "99233", "99285"],
    checkFn: (codes: string[], context: string) => {
      const highComplexityCodes = ["99205", "99215", "99223", "99233", "99285"];
      const found = codes.filter(c => highComplexityCodes.includes(c));
      return found.length > 0 && (context.toLowerCase().includes("routine") || context.toLowerCase().includes("checkup") || context.toLowerCase().includes("cold") || context.toLowerCase().includes("flu"));
    }
  },
  {
    id: "unbundling",
    name: "Possible Unbundling",
    description: "Multiple procedure codes that should be billed together as a single bundled code",
    affectedCodes: [],
    checkFn: (codes: string[], _context: string) => {
      const labPanel = ["85025", "80048", "80053"];
      const foundLabs = codes.filter(c => labPanel.includes(c));
      return foundLabs.length >= 2;
    }
  },
  {
    id: "duplicate",
    name: "Duplicate Charges",
    description: "The same procedure code appears more than once on the same date of service",
    affectedCodes: [],
    checkFn: (codes: string[], _context: string) => {
      const seen = new Set<string>();
      const duplicates = new Set<string>();
      for (const code of codes) {
        if (seen.has(code)) duplicates.add(code);
        seen.add(code);
      }
      return duplicates.size > 0;
    }
  }
];

function extractCodes(text: string): { icd10: string[]; cpt: string[] } {
  const icd10Pattern = /\b([A-TV-Z][0-9][0-9A-Z](?:\.[0-9A-Z]{1,4})?)\b/gi;
  const cptPattern = /\b([0-9]{5}[A-Z]?)\b/g;

  const icd10Matches = [...text.matchAll(icd10Pattern)].map(m => m[1].toUpperCase());
  const cptMatches = [...text.matchAll(cptPattern)].map(m => m[1]);

  // Deduplicate while preserving order
  const icd10 = [...new Set(icd10Matches)];
  const cpt = [...new Set(cptMatches)];

  return { icd10, cpt };
}

function extractLineItems(text: string): Array<{ description: string; code: string; amount: number }> {
  const items: Array<{ description: string; code: string; amount: number }> = [];

  // Pattern: code followed by description and dollar amount
  const linePattern = /([0-9]{5}[A-Z]?)[\s\t]+([^\n$]{5,60})[\s\t]+\$?([\d,]+(?:\.\d{2})?)/g;
  let match;
  while ((match = linePattern.exec(text)) !== null) {
    items.push({
      code: match[1],
      description: match[2].trim(),
      amount: parseFloat(match[3].replace(/,/g, ""))
    });
  }

  // Also try: description then amount on same line
  const pricePattern = /([A-Za-z][^\n$]{10,60})\s+\$?([\d,]+(?:\.\d{2})?)/g;
  while ((match = pricePattern.exec(text)) !== null) {
    const amount = parseFloat(match[2].replace(/,/g, ""));
    if (amount > 0 && amount < 1000000) {
      const exists = items.some(i => Math.abs(i.amount - amount) < 0.01);
      if (!exists) {
        items.push({ description: match[1].trim(), code: "", amount });
      }
    }
  }

  return items.slice(0, 50);
}

function analyzeBill(billText: string, diagnosisCodes: string[], procedureCodes: string[]): {
  issues: Array<{ severity: "high" | "medium" | "low"; title: string; description: string; recommendation: string; codes?: string[] }>;
  validCodes: Array<{ code: string; type: "ICD10" | "CPT"; description: string; valid: boolean }>;
  suspiciousCodes: string[];
  summary: string;
} {
  const issues: Array<{ severity: "high" | "medium" | "low"; title: string; description: string; recommendation: string; codes?: string[] }> = [];
  const validCodes: Array<{ code: string; type: "ICD10" | "CPT"; description: string; valid: boolean }> = [];
  const suspiciousCodes: string[] = [];

  // Validate ICD-10 codes
  for (const code of diagnosisCodes) {
    const prefix = code.substring(0, 3);
    const known = ICD10_CODES[prefix];
    if (known) {
      validCodes.push({ code, type: "ICD10", description: known.description, valid: true });
    } else {
      validCodes.push({ code, type: "ICD10", description: "Unknown/unrecognized code — verify with provider", valid: false });
      suspiciousCodes.push(code);
      issues.push({
        severity: "high",
        title: `Unrecognized Diagnosis Code: ${code}`,
        description: `The ICD-10 diagnosis code "${code}" does not match any known standard medical code. This could indicate a billing error, a typo, or fraud.`,
        recommendation: `Request an itemized bill and ask your provider to explain what medical condition this code represents. Contact your insurance company to verify.`,
        codes: [code]
      });
    }
  }

  // Validate CPT codes
  for (const code of procedureCodes) {
    const known = CPT_CODES[code];
    if (known) {
      validCodes.push({ code, type: "CPT", description: known.description, valid: true });
    } else {
      validCodes.push({ code, type: "CPT", description: "Unknown/unrecognized procedure code — verify with provider", valid: false });
      suspiciousCodes.push(code);
      issues.push({
        severity: "medium",
        title: `Unrecognized Procedure Code: ${code}`,
        description: `The CPT procedure code "${code}" was not found in standard billing databases. This may be a specialty code, a billing error, or require verification.`,
        recommendation: `Ask your provider for a written explanation of what service this code represents and whether it was actually performed.`,
        codes: [code]
      });
    }
  }

  // Check for duplicate CPT codes
  const cptSeen = new Set<string>();
  const cptDuplicates = new Set<string>();
  for (const code of procedureCodes) {
    if (cptSeen.has(code)) cptDuplicates.add(code);
    cptSeen.add(code);
  }
  if (cptDuplicates.size > 0) {
    const dupList = [...cptDuplicates].join(", ");
    issues.push({
      severity: "high",
      title: "Duplicate Procedure Codes Detected",
      description: `The following CPT codes appear more than once: ${dupList}. Duplicate billing is a common error that results in being charged twice for the same service.`,
      recommendation: "Request an itemized bill and dispute any charges that appear more than once for the same date of service unless you received the service multiple times.",
      codes: [...cptDuplicates]
    });
    suspiciousCodes.push(...cptDuplicates);
  }

  // Check for unbundling (multiple codes that should be one)
  const labCodes = procedureCodes.filter(c => ["85025", "80048", "80053", "80061"].includes(c));
  if (labCodes.length >= 2) {
    issues.push({
      severity: "medium",
      title: "Possible Lab Test Unbundling",
      description: `Multiple individual lab codes were billed (${labCodes.join(", ")}). Providers sometimes bill for tests separately that should be billed as a single panel, inflating the total cost.`,
      recommendation: "Ask your provider if these tests could have been billed as a single panel code. Compare against your insurance's Explanation of Benefits (EOB).",
      codes: labCodes
    });
  }

  // Check for upcoding hints
  const highEMCodes = procedureCodes.filter(c => ["99205", "99215", "99285"].includes(c));
  const lowComplexityDiagnoses = diagnosisCodes.some(c => {
    const prefix = c.substring(0, 3);
    return ["J00", "J06", "R05", "R51", "Z23"].includes(prefix);
  });
  if (highEMCodes.length > 0 && lowComplexityDiagnoses) {
    issues.push({
      severity: "medium",
      title: "Possible Upcoding — High Complexity Visit Code",
      description: `A Level 5 (highest complexity) E&M visit code (${highEMCodes.join(", ")}) was billed alongside what appears to be a relatively routine diagnosis. This mismatch may indicate upcoding.`,
      recommendation: "Request documentation of medical necessity for the high-complexity billing level. Ask your insurance company to review the visit notes to ensure the complexity code is justified.",
      codes: highEMCodes
    });
  }

  // Check for excessive anesthesia time charges
  const anesthesiaCodes = procedureCodes.filter(c => c.startsWith("00"));
  if (anesthesiaCodes.length > 2) {
    issues.push({
      severity: "low",
      title: "Multiple Anesthesia Charges",
      description: "Multiple anesthesia codes were billed. Anesthesia is typically billed as a single charge based on time units.",
      recommendation: "Verify the anesthesia charges against your anesthesia provider's itemized bill and compare with your insurance EOB.",
      codes: anesthesiaCodes
    });
  }

  // Generate summary
  const highIssues = issues.filter(i => i.severity === "high").length;
  const medIssues = issues.filter(i => i.severity === "medium").length;
  const totalIssues = issues.length;

  let summary = "";
  if (totalIssues === 0) {
    summary = "No obvious billing irregularities were detected. The codes on your bill appear to be standard and recognizable. However, we recommend always verifying charges against your insurance Explanation of Benefits (EOB) and requesting an itemized bill.";
  } else if (highIssues > 0) {
    summary = `${totalIssues} potential billing issue${totalIssues > 1 ? "s were" : " was"} found, including ${highIssues} high-severity concern${highIssues > 1 ? "s" : ""}. We strongly recommend disputing these charges with your insurance provider and the billing department.`;
  } else {
    summary = `${totalIssues} potential billing concern${totalIssues > 1 ? "s were" : " was"} identified that warrant${totalIssues === 1 ? "s" : ""} follow-up. Review the details below and consider contacting your provider's billing department.`;
  }

  return { issues, validCodes, suspiciousCodes, summary };
}

function generateDisputeLetter(
  patientName: string,
  providerName: string,
  billDate: string,
  issues: Array<{ severity: string; title: string; description: string; recommendation: string; codes?: string[] }>
): string {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const issueLines = issues.map((issue, i) => {
    const codeStr = issue.codes && issue.codes.length > 0 ? ` (Codes: ${issue.codes.join(", ")})` : "";
    return `${i + 1}. ${issue.title}${codeStr}
   ${issue.description}
   Requested Action: ${issue.recommendation}`;
  }).join("\n\n");

  return `${today}

${patientName || "[YOUR FULL NAME]"}
[Your Address]
[City, State ZIP]
[Your Phone Number]
[Your Email Address]

Billing Department
${providerName || "[PROVIDER/HOSPITAL NAME]"}
[Provider Address]
[City, State ZIP]

RE: Formal Billing Dispute — Date of Service: ${billDate || "[DATE OF SERVICE]"}
Patient Account Number: [YOUR ACCOUNT NUMBER]
Insurance Member ID: [YOUR INSURANCE ID]

To Whom It May Concern:

I am writing to formally dispute charges on my medical bill dated ${billDate || "[DATE]"} from ${providerName || "[PROVIDER NAME]"}. After a careful review of the itemized bill, I have identified the following concerns that I believe require correction or clarification:

${issueLines}

In accordance with my rights under the No Surprises Act and applicable state billing dispute laws, I request the following:

1. A complete itemized bill showing each service, procedure code, diagnosis code, and corresponding charge.
2. Written documentation of medical necessity for each disputed charge.
3. A written response to this dispute within 30 days.
4. A hold on any collections activity pending resolution of this dispute.
5. Confirmation that all charges have been submitted to my insurance provider before billing me.

I am prepared to work cooperatively to resolve these concerns. However, if I do not receive a satisfactory response within 30 days, I will escalate this dispute to:
- My state's Department of Insurance
- The Centers for Medicare & Medicaid Services (CMS) if applicable
- The Consumer Financial Protection Bureau (CFPB)
- My state's Attorney General's office

Please contact me at the address or phone number above to discuss resolution.

Sincerely,

${patientName || "[YOUR SIGNATURE]"}
${patientName || "[YOUR PRINTED NAME]"}

Enclosures:
- Copy of disputed bill
- Copy of insurance card
- Copy of Explanation of Benefits (if available)
`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();
    const { analysisId, billText, patientName, providerName, billDate, sessionId } = body;

    if (!billText || !sessionId) {
      return new Response(JSON.stringify({ error: "billText and sessionId are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Extract codes from bill text
    const { icd10, cpt } = extractCodes(billText);

    // Extract line items
    const lineItems = extractLineItems(billText);

    // Run analysis
    const { issues, validCodes, suspiciousCodes, summary } = analyzeBill(billText, icd10, cpt);

    const issuesFound = issues.length > 0;

    // Generate dispute letter if issues found
    const disputeLetter = issuesFound
      ? generateDisputeLetter(patientName || "", providerName || "", billDate || "", issues)
      : "";

    const analysisResult = {
      summary,
      issues,
      validCodes,
      suspiciousCodes,
      totalCodesFound: icd10.length + cpt.length,
      icd10Count: icd10.length,
      cptCount: cpt.length
    };

    // Update or insert the analysis record
    if (analysisId) {
      await supabase
        .from("bill_analyses")
        .update({
          diagnosis_codes: icd10,
          procedure_codes: cpt,
          line_items: lineItems,
          analysis_result: analysisResult,
          dispute_letter: disputeLetter,
          status: "analyzed",
          issues_found: issuesFound,
          patient_name: patientName || "",
          provider_name: providerName || "",
          bill_date: billDate || "",
          raw_bill_text: billText
        })
        .eq("id", analysisId)
        .eq("session_id", sessionId);
    } else {
      await supabase
        .from("bill_analyses")
        .insert({
          diagnosis_codes: icd10,
          procedure_codes: cpt,
          line_items: lineItems,
          analysis_result: analysisResult,
          dispute_letter: disputeLetter,
          status: "analyzed",
          issues_found: issuesFound,
          patient_name: patientName || "",
          provider_name: providerName || "",
          bill_date: billDate || "",
          raw_bill_text: billText,
          session_id: sessionId
        });
    }

    return new Response(
      JSON.stringify({
        success: true,
        icd10Codes: icd10,
        cptCodes: cpt,
        lineItems,
        analysisResult,
        disputeLetter,
        issuesFound
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
