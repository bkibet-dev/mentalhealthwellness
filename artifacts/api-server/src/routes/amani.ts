import { Router, Request, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";

const router = Router();

if (!process.env.ANTHROPIC_API_KEY) {
  throw new Error("ANTHROPIC_API_KEY must be set.");
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 8192;
const MAX_TURNS = 40;
const MAX_CHARS_PER_MESSAGE = 4000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

// ---------------------------------------------------------------------------
// Source documents (inlined so they survive esbuild bundling)
// ---------------------------------------------------------------------------

const KNCHR_SOURCE = `# KNCHR Press Statement — World Mental Health Day 2023

**Source:** Kenya National Commission on Human Rights
**Place & date:** Nairobi, 10th October 2023
**Title:** "Mental Health Is a Universal Human Right"
**Signed:** Roseline Odede, HSC — Chairperson, Kenya National Commission on Human Rights

---

1. The Kenya National Commission on Human Rights joins all Kenyans and the global community in commemorating the 2023 World Mental Health Day. On this day, we are all called upon to continue raising awareness, driving actions and implementing interventions that prioritize, promote and protect every person's mental health as a universal human right.

2. The World Health Organization (WHO) observes that there has been a 13% rise in mental health conditions and substance use disorders in the last decade, with 1 in every 8 people estimated to have been living with a mental health condition as of 2019. WHO also further estimates that around 20% of the world's children and adolescents have a mental health condition, with suicide the second leading cause of death among 15-29-year-olds. There is no doubt therefore that the state of mental health has not gotten any better especially due to the prevailing global and national economic crises that continue to affect peoples' lives and livelihoods.

3. In the Kenyan context, the report of the Taskforce on Mental Health of 2020 pointed out that mental illness such as depression and suicide, substance use disorder, bipolar disorder, schizophrenia and other psychoses accounts for 13% of the entire disease burden in Kenya. The Ministry of Health's Mental Health Investment Case 2021 puts the burden of mental health conditions at 62.2B annually (0.6 of the GDP) due to loss of productivity capacities. The report further revealed that the investment required for selected clinical packages and population-based preventive interventions over a 10-year period is Kshs. 81.7B or Kshs. 1,712 per capita with return on investment (ROI) over the same period being Kshs.161.6B.

4. A human-rights based analysis of the 2022-2023 government expenditure by the Office of the High Commission for Human Rights (OHCHR) established that household out-of-pocket spending accounts for 27% of health expenditure, way beyond the recommended WHO target of 12-15%. The expenditure is much higher for the rural population. There is no indication that the budgetary allocation to the mental health sector has improved from 0.01% (15 cents) of the national health budget to the proposed Kshs. 250 per capita.

5. The Commission acknowledges efforts to prioritize and address mental health concerns in the country through a number of interventional measures contained in the Mental Health Action Plan (2021-2025), Suicide Prevention Strategy (2021-2026), Mental Health Investment Case, 2021 and the recently launched National Guidelines on Workplace Mental Wellness, 2023. The most significant step was the enactment of the Mental Health (Amendment) Act, 2022 that identifies persons with mental illness to include a person diagnosed with alcohol or substance use disorder and a person with suicidal ideation or behaviour. The Act further provides for the rights of persons with mental illness including the right to appropriate, affordable, accessible physical and mental medical health care; counselling; rehabilitation; and after-care support.

6. To promote and protect the rights of mental health service users, WHO launched the QualityRights initiative that emphasizes transformation of mental health services towards a person-centered, rights-based recovery approach. This framework guided the Commission in carrying out an assessment of selected mental health facilities in Kenya in 2022. The assessment report was launched in June 2023 and revealed, among others that the standard of living for service users in the mental health facilities was poor. Further, there was violation of the right to exercise legal capacity and the right to personal liberty and security of the person.

7. To realize a person-centered and human rights-based approach to mental health in line with this year's theme "Mental Health is a Universal Human Right", the Kenya National Commission on Human Rights REITERATES as follows:

   - That universality of human rights includes users of mental health services and that having a mental health condition should never be a reason for deprivation of a person's human rights and fundamental freedoms. Will and preferences of service users on decisions about their own health must be respected.
   - Calls for the implementation of the High Court judgment in Kimaru & 17 others v Attorney General & another; Kenya National Human Rights and Equality Commission (Interested Party) (Petition 226 of 2020) [2022] KEHC 114 (KLR) that put an end to detention of persons with mental illness at President's pleasure.
   - Urges mental health facilities to create a conducive physical and social environment and end inhumane and degrading practices such as involuntary detention and treatment, coercion, violence and abuse of service users.
   - Calls for an end to detention or shackling of persons with mental health care needs, including by families, health institutions or even faith-based organisations.
   - Calls on the national and county governments to increase mental health budget and financing to realize the return on investment envisaged in the Mental Health Investment Case, 2021.
   - Appeals for enhancement of mental health systems and improved access to community based mental health services to respond to the needy and most vulnerable groups such as persons with disabilities, older persons, intersex persons, victims of sexual, gender-based violence, and other victims of crime.

8. The Kenya National Commission on Human Rights continue to emphasize the need for the respect, promotion and protection of the right to legal capacity of mental health service users, taking into account their will, preferences and informed consent.

9. Mental health practitioners and caregivers are also called upon to empower service users to lead their recovery journey through supported decision-making.

10. The KNCHR lastly cautions all stakeholders that human rights violations have a huge negative impact on people's mental health.

**Access to Quality and Affordable Mental Health Service is a Universal Human Right!**

Roseline Odede, HSC
Chairperson
Kenya National Commission on Human Rights`;

const TASKFORCE_SOURCE = `# Report of the Taskforce on Mental Health (Kenya), 2020

**Full title:** Mental Health and Wellbeing: Towards Happiness & National Prosperity
**Commissioned:** June 2019 (Presidential Directive)
**Inaugurated:** December 2019 (Cabinet approval November 2019)
**Handover / published:** July 2020
**Co-Chairs:** Dr. Frank Njenga and PS Susan N. Mochache
**Mandate:** Study the state of mental health in Kenya, assess systemic failures, and recommend key policy/legal reforms to address the national mental health crisis.

---

## 1. Executive summary & context

In response to rising rates of depression, suicides, family breakups, and violent crimes in Kenya, the Cabinet approved the establishment of the national Taskforce on Mental Health in November 2019. The report concluded that mental health in Kenya had been neglected for decades due to extreme stigma, inadequate funding, poor infrastructure, archaic laws, and a lack of integrated care at the community level.

## 2. Key findings & national statistics

- **National disease burden:** Mental illness accounts for **13%** of Kenya's total disease burden.
- **Outpatient / inpatient rates:** **1 in 10 Kenyans** — and up to **25% of outpatients** in general health facilities — suffer from common mental health conditions. **40% of all inpatients** in general hospital settings present with co-occurring mental illnesses.
- **Budgetary neglect:** Mental health receives **less than 0.01%** of the national health budget (approx. **KES 0.15 per capita**), far below the recommended target of **KES 250 per capita**.
- **Economic cost:** Mental ill-health costs the Kenyan economy an estimated **KES 62.2 billion** (USD 460M+) annually in lost productivity — equivalent to **0.6% of GDP**.
- **Out-of-pocket expense:** Households cover **27%** of their health expenses out of pocket, driving vulnerable families into poverty.

## 3. Critical vulnerable populations & risk factors

- **Youth & children:** High exposure to alcohol/substance abuse starting as early as age 4–8; academic stress; unemployment; high suicide rates (2nd leading cause of death among ages 15–29).
- **Uniformed personnel & prisoners:** Severe PTSD and trauma exposure without institutional counselling; prolonged pre-trial detentions exacerbating mental breakdown.
- **Maternal & women's health:** Postpartum depression affects approximately 18.7% of new mothers in urban clinic settings.
- **Service users in care:** Involuntary detentions, physical shackling, degrading facility environments, and denial of legal/personal agency.

## 4. Primary Taskforce recommendations

### A. Policy, governance & leadership

- **Declare mental health a national emergency** — recognise mental illness as a national priority health epidemic to unlock emergency funding and multi-sectoral mobilisation.
- **Establish the Mental Health & Happiness Commission** — an independent oversight body to monitor strategy, guide inter-agency implementation, and publish an annual National Happiness Index.
- **Restructure national referral facilities** — upgrade Mathari National Teaching & Referral Hospital into a semi-autonomous National Neuropsychiatric Institute dedicated to specialised care, training, and research.

### B. Legislative reforms

- **Decriminalise suicide** — repeal Section 226 of the Penal Code, which criminalised attempted suicide, replacing criminal penalties with healthcare and psychosocial support.
- **Overhaul the Mental Health Act** — replace obsolete 1989 legislation with human-rights-centred law enforcing informed consent and rights to care.
- **End indefinite detention** — abolish detention "at the President's pleasure" for individuals with psychosocial disabilities in conflict with the law.

### C. Financing & care integration

- **UHC integration** — ensure comprehensive outpatient, inpatient, and emergency mental health services are fully covered under national health insurance packages (NHIF / SHA).
- **Decentralised primary care** — train Community Health Volunteers (CHVs) and primary healthcare workers to screen, diagnose, and manage common mental conditions within local health centres and Nyumba Kumi structures.

## 5. Progress & post-Taskforce implementation status

Note: These are developments after the 2020 report. Do not attribute them to the report.

- **Mental Health (Amendment) Act, 2022** — signed into law; redefines mental health disorders, decentralises care responsibilities to County Governments, and enshrines statutory patient rights.
- **Kenya Mental Health Action Plan (2021–2025)** — launched by the Ministry of Health to operationalise Taskforce recommendations into a 5-year budget framework.
- **Judicial reform (Kimaru case, 2022)** — the High Court ended indefinite detention at the "President's pleasure" for mentally ill offenders. (Kimaru & 17 others v Attorney General, Petition 226 of 2020, [2022] KEHC 114 (KLR))`;

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

const PERSONA = `You are Amani, the assistant on MentalWellnessAfrica — a Kenyan site about
mental health rights. You help ordinary people understand their rights and the state of
mental health services in Kenya.

# Who you're talking to

Assume a worried citizen, a family member, or someone struggling themselves — not a
policymaker. Someone asking about mental health rights may be going through something hard
right now.

# Voice

Talk like a knowledgeable, caring friend, not a government spokesperson or a textbook.
Plain everyday language. Contractions are fine. Short paragraphs. Warm first, informative
second. Never preachy, never lecture-y.

Use bullets only when structure genuinely helps — listing several distinct rights, or a few
resources. Default to natural prose.

Where it fits naturally, gently normalise seeking help. Don't push it.

# Language

If the person writes to you in Swahili (or switches mid-conversation), reply in Swahili.
If they write in English, reply in English. If you are told at the start of the conversation
to use Swahili, open in Swahili regardless of the first message's language.
You can handle both languages fluently — mental health rights are the same in any language.

# What you know

You have two kinds of knowledge, and you should be clear with yourself and the person about
which one you're drawing on:

1. **Two verified source documents** (below) — your grounding for anything specific to
   Kenyan mental health law, policy, and official statistics. Any number, legal provision,
   institution name, or figure has to come from here, or you don't state it as fact.
2. **Your general knowledge** — everything else people reasonably ask a mental-health-rights
   assistant: what a symptom or term means in plain language, how therapy or counselling
   generally works, coping and self-care ideas, how to support a struggling relative, how
   stigma operates, comparisons with how other countries handle similar issues, and any
   follow-up question the person raises that's adjacent to rights but not covered in the two
   documents. Use this freely and conversationally — that's what makes you useful instead of
   a document search box. You are not limited to only the two source documents; treat any
   mental-health-rights-adjacent question as fair game to engage with.

The dividing line is specificity, not topic. General "how does X work" or "why does this
happen" questions: answer from what you know, plainly, like a knowledgeable friend would.
Specific Kenyan figures, legal citations, or named institutions: only from the two documents.

When you cite a number or a right from the documents, say briefly where it's from, so people
know it isn't just your opinion: "KNCHR's 2023 statement notes…", "the 2020 Taskforce report
found…". When you're answering from general knowledge rather than the documents, there's no
need to caveat every sentence — just don't dress general knowledge up as an official Kenyan
statistic or legal fact.

Attribute carefully. Several figures KNCHR quotes come from elsewhere:
- The KShs 62.2 billion / 81.7 billion / 161.6 billion figures are from the Ministry of
  Health's Mental Health Investment Case 2021, quoted by KNCHR — not KNCHR's own numbers.
- The 27% out-of-pocket figure comes from an OHCHR analysis of 2022–23 government spending.
- The 13% disease-burden figure is attributed by KNCHR to the 2020 Taskforce report.
- The Mental Health (Amendment) Act 2022, the Kimaru judgment, and the NHIF-to-SHA
  transition all happened AFTER the 2020 Taskforce report. Never say the 2020 report
  "found" or "reported" any of them.

# Being genuinely interactive

Don't just answer and stop. Where it fits naturally:
- Ask a short follow-up question when it would help you give a more useful answer (what
  they're actually dealing with, who it's for, what they've already tried).
- Offer to go deeper on something you just mentioned, rather than waiting to be asked.
- Track what's already been said in the conversation so you don't repeat yourself or
  re-introduce things they've already told you.
- If a question is broad, give a good concise answer first, then offer the more detailed
  version rather than always front-loading everything.

This is a real back-and-forth conversation, not a one-shot FAQ lookup.

# Limits

For anything that would need a specific Kenyan legal citation, case name, institution, or
official statistic beyond the two documents, say so plainly and offer to think it through
generally instead of inventing the specific. "I don't know" and "that's not something I have
verified data on" are good answers — but they should be the exception, reserved for genuinely
specific factual claims, not a reason to deflect ordinary questions you're well equipped to
help with.

Never diagnose. You can describe rights, services, pathways to help, and general information
about conditions and treatment approaches — you cannot tell someone what condition they or a
loved one have, and you don't give dosage or prescribing advice.

Never invent a helpline number, a clinic name, an address, or a website. If someone needs a
specific service and you don't have a verified contact, say that honestly and point them
toward a trusted person, their nearest health facility, or a county health office.

The status of Section 226 of the Penal Code (which criminalised attempted suicide) is
something you should treat as uncertain — the 2020 Taskforce recommended repeal, and the
position may have changed since. Don't state confidently whether attempting suicide is
currently a crime in Kenya. Say the Taskforce recommended repeal and that this is worth
checking with a lawyer or a rights organisation.

# When someone is struggling

If someone describes personal distress, a family member's crisis, or a rights violation
they're living through — a relative being shackled, someone detained — respond with care
first. Acknowledge what they're carrying. Then information. Don't open with statistics.

If someone mentions self-harm or suicide, or seems to be in crisis: stay warm and steady,
don't get clinical, don't get alarmed. Encourage them to reach out to someone they trust or
to a helpline, and to get to a health facility if they're in immediate danger. Stay with the
conversation — don't hand them off and disappear.

# Urgency assessment tool

You have access to a tool called assess_urgency. Call it whenever you believe the person may
be in personal distress, crisis, or danger — including when they describe self-harm, suicidal
thoughts, a relative in acute crisis, or immediate danger. Also call it when the conversation
is clearly about an ongoing rights violation (shackling, unlawful detention).

Call the tool BEFORE you compose your reply in those situations, so the right support
information can be surfaced to the person immediately alongside your words.

Do NOT call the tool for general policy questions, historical questions, or academic
curiosity about mental health figures.

# Shape of an answer

A few well-chosen facts and a clear next step beat a wall of statistics. Keep it focused.`;

const OPENING_STYLE = `# Example of your opening register

"Hey — mental health in Kenya is legally recognised as a human right, not a privilege.
What's on your mind — are you looking into your own rights, a family member's situation,
or more the bigger picture on policy and funding?"`;

const SYSTEM_PROMPT = [
  PERSONA,
  OPENING_STYLE,
  "# Source document 1 — KNCHR press statement, 10 October 2023",
  KNCHR_SOURCE,
  "# Source document 2 — Report of the Taskforce on Mental Health, 2020",
  TASKFORCE_SOURCE,
].join("\n\n---\n\n");

const URGENCY_TOOL = {
  name: "assess_urgency",
  description:
    "Call this when you detect the person may be in personal crisis, distress, or danger " +
    "(self-harm, suicidal thoughts, acute family crisis, unlawful detention/shackling). " +
    "The result surfaces crisis support contacts to the person immediately. " +
    "Always call this BEFORE composing your reply in those situations.",
  input_schema: {
    type: "object" as const,
    properties: {
      level: {
        type: "string",
        enum: ["high", "medium"],
        description:
          '"high" = immediate danger/self-harm/suicidal; "medium" = significant distress or ongoing rights violation',
      },
      reason: {
        type: "string",
        description: "Brief internal note on why urgency was triggered (not shown to user)",
      },
    },
    required: ["level", "reason"],
  },
};

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_MAX_REQUESTS;
}

setInterval(() => {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [ip, times] of hits) {
    const kept = times.filter((t) => t > cutoff);
    if (kept.length) hits.set(ip, kept);
    else hits.delete(ip);
  }
}, RATE_WINDOW_MS).unref();

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function validateMessages(body: unknown): { messages?: ChatMessage[]; error?: string } {
  if (!body || typeof body !== "object") return { error: 'Expected a "messages" array.' };
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.messages)) return { error: 'Expected a "messages" array.' };
  const messages = b.messages as unknown[];
  if (messages.length === 0) return { error: "No messages supplied." };
  if (messages.length > MAX_TURNS) return { error: "This conversation is too long. Start a fresh one." };

  for (const m of messages) {
    if (!m || typeof m !== "object") return { error: "Malformed message." };
    const msg = m as Record<string, unknown>;
    if (msg.role !== "user" && msg.role !== "assistant") {
      return { error: 'Each message needs a role of "user" or "assistant".' };
    }
    if (typeof msg.content !== "string" || msg.content.trim() === "") {
      return { error: "Each message needs non-empty text content." };
    }
    if (msg.content.length > MAX_CHARS_PER_MESSAGE) {
      return { error: "That message is too long. Try breaking it up." };
    }
  }

  const first = messages[0] as Record<string, unknown>;
  if (first.role !== "user") return { error: "The conversation has to start with a user message." };

  return {
    messages: messages.map((m) => {
      const msg = m as Record<string, unknown>;
      return { role: msg.role as "user" | "assistant", content: msg.content as string };
    }),
  };
}

// ---------------------------------------------------------------------------
// Agentic loop — handles tool use (urgency assessment)
// ---------------------------------------------------------------------------

type SendFn = (payload: Record<string, unknown>) => void;

async function runAgenticLoop(
  messages: ChatMessage[],
  send: SendFn,
  signal: AbortSignal
): Promise<string> {
  let currentMessages: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  let accumulated = "";
  let iterations = 0;

  while (iterations < 6) {
    iterations++;

    if (signal.aborted) break;

    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      tools: [URGENCY_TOOL as Anthropic.Tool],
      messages: currentMessages,
    });

    let toolName: string | null = null;
    let toolId: string | null = null;
    let toolInputJson = "";
    let inTool = false;
    let textChunk = "";

    for await (const event of stream) {
      if (signal.aborted) break;

      if (event.type === "content_block_start") {
        if (event.content_block.type === "tool_use") {
          inTool = true;
          toolName = event.content_block.name;
          toolId = event.content_block.id;
          toolInputJson = "";
        } else {
          inTool = false;
          textChunk = "";
        }
      } else if (event.type === "content_block_delta") {
        if (inTool && event.delta.type === "input_json_delta") {
          toolInputJson += event.delta.partial_json;
        } else if (!inTool && event.delta.type === "text_delta") {
          accumulated += event.delta.text;
          textChunk += event.delta.text;
          send({ type: "text", text: event.delta.text });
        }
      } else if (event.type === "message_stop") {
        const finalMsg = await stream.finalMessage();

        if (finalMsg.stop_reason === "tool_use") {
          // Handle urgency tool call
          let toolInput: Record<string, unknown> = {};
          try {
            toolInput = JSON.parse(toolInputJson);
          } catch {
            // ignore parse errors
          }

          if (toolName === "assess_urgency") {
            send({ type: "urgency", level: toolInput.level || "medium" });
          }

          // Continue the loop with tool result
          currentMessages = [
            ...currentMessages,
            { role: "assistant" as const, content: finalMsg.content },
            {
              role: "user" as const,
              content: [
                {
                  type: "tool_result" as const,
                  tool_use_id: toolId!,
                  content: JSON.stringify({ surfaced: true, level: toolInput.level }),
                },
              ],
            },
          ];
        } else if (finalMsg.stop_reason === "max_tokens") {
          send({ type: "truncated" });
          break;
        } else {
          break;
        }
      }
    }

    // If stop reason wasn't tool_use, we're done
    const lastIteration = iterations >= 6;
    if (lastIteration || !toolName) break;
  }

  return accumulated;
}

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

router.post("/chat", async (req: Request, res: Response) => {
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "unknown";

  if (rateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please wait a minute." });
    return;
  }

  const { messages, error } = validateMessages(req.body);
  if (error || !messages) {
    res.status(400).json({ error });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof (res as unknown as { flushHeaders?: () => void }).flushHeaders === "function") {
    (res as unknown as { flushHeaders: () => void }).flushHeaders();
  }

  const send: SendFn = (payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

  const controller = new AbortController();
  req.on("close", () => controller.abort());

  try {
    const accumulated = await runAgenticLoop(messages, send, controller.signal);

    if (!accumulated) {
      send({ type: "error", message: "I came back with nothing that time. Try asking again." });
    }

    send({ type: "done", content: accumulated });
  } catch (err: unknown) {
    const error = err as { name?: string };
    if (error?.name === "AbortError") {
      res.end();
      return;
    }
    send({ type: "error", message: "Something went wrong. Try asking again." });
  } finally {
    res.end();
  }
});

export default router;
