export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  readingTime: string;
  category: string;
  content: string; // HTML string
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-write-a-cover-letter',
    title: 'How to Write a Cover Letter That Gets Interviews',
    description:
      'A step-by-step guide to writing compelling cover letters that stand out from the pile and land you interviews.',
    publishedAt: '2024-11-15',
    readingTime: '7 min read',
    category: 'Cover Letters',
    content: `
<h2>Why Cover Letters Still Matter</h2>
<p>Despite rumors of their demise, cover letters remain a powerful differentiator. When two candidates have identical résumés, the cover letter is often the deciding factor. It's your chance to tell a story the résumé can't.</p>

<h2>The Three-Part Structure</h2>
<p>Every effective cover letter follows a simple structure:</p>
<ol>
  <li><strong>Hook</strong> — Open with a specific achievement or a compelling reason you're drawn to <em>this</em> company.</li>
  <li><strong>Body</strong> — Connect 2–3 of your most relevant experiences directly to the job description.</li>
  <li><strong>Close</strong> — Express genuine enthusiasm and make a clear, confident ask for the interview.</li>
</ol>

<h2>Avoid These Common Mistakes</h2>
<ul>
  <li><strong>Rehashing your résumé</strong> — Your cover letter should add new information, not repeat bullet points.</li>
  <li><strong>Generic openers</strong> — "I am writing to apply for…" is a sure-fire way to lose attention immediately.</li>
  <li><strong>Focusing on what you want</strong> — Frame everything around what you bring to <em>them</em>, not what the role offers you.</li>
  <li><strong>Being too long</strong> — One page max. Three to four focused paragraphs is ideal.</li>
</ul>

<h2>Mirror the Job Description Language</h2>
<p>Hiring managers and ATS systems scan for specific keywords. Read the job posting carefully and weave in the exact phrases they use — "cross-functional collaboration," "data-driven decision making," etc. — where they genuinely apply to your background.</p>

<h2>Tailor Every Single One</h2>
<p>A slightly tailored cover letter dramatically outperforms a generic one. At minimum, change the company name, the role title, and one specific detail about why <em>that</em> company appeals to you. Reference a recent product launch, a value from their about page, or a challenge their industry is facing.</p>

<h2>Use AI as a Starting Point, Not a Crutch</h2>
<p>Tools like JobDraft.ai can generate a strong first draft in seconds — but always read it out loud and add your own voice. Hiring managers can spot generic AI text. Add a specific story, a number, or a personal detail that only you could write.</p>

<h2>The Final Checklist</h2>
<ul>
  <li>Addressed to a specific person (find the hiring manager on LinkedIn if needed)</li>
  <li>Opening line is not "I am writing to apply for…"</li>
  <li>Every paragraph connects your experience to their needs</li>
  <li>No typos — read it backwards, then forward</li>
  <li>Under one page</li>
  <li>Saved as PDF before sending</li>
</ul>
    `,
  },
  {
    slug: 'interview-prep-tips',
    title: '10 Interview Prep Tips That Will Make You Confident',
    description:
      'Practical, research-backed strategies to prepare for any job interview — from behavioural questions to salary negotiation.',
    publishedAt: '2024-11-22',
    readingTime: '9 min read',
    category: 'Interview Prep',
    content: `
<h2>Preparation Is the Differentiator</h2>
<p>Most candidates walk into interviews hoping for the best. The ones who get offers walk in having done the work. Here are ten tactics that will separate you from the pack.</p>

<h2>1. Research Deeply, Not Broadly</h2>
<p>Go beyond the homepage. Read recent press releases, the CEO's LinkedIn posts, their latest earnings call transcript (for public companies), and Glassdoor reviews. Know their biggest challenges and recent wins before you walk in.</p>

<h2>2. Master the STAR Method</h2>
<p>For every behavioural question ("Tell me about a time you…"), structure your answer: <strong>Situation, Task, Action, Result</strong>. Keep the Situation brief, expand on Action, and always quantify the Result. "I increased conversion by 18%" beats "I improved our numbers."</p>

<h2>3. Prepare 5–7 Core Stories</h2>
<p>Develop a handful of versatile stories from your career that can answer multiple question types — leadership, conflict, failure, success under pressure, collaboration. One good story can answer ten different questions with slight reframing.</p>

<h2>4. Study the Job Description Line by Line</h2>
<p>Every bullet point in a JD is a potential interview question. For each requirement, have a ready example from your past that demonstrates that skill.</p>

<h2>5. Prepare Smart Questions to Ask</h2>
<p>The questions you ask signal how you think. Good ones: "What does success look like in this role after 90 days?" or "What's the biggest challenge your team is facing right now?" Avoid asking anything easily Googleable.</p>

<h2>6. Mock Interview Out Loud</h2>
<p>There's a huge gap between "knowing" an answer and delivering it smoothly. Practice out loud — ideally with a friend, but even alone in front of a mirror. Record yourself and watch it back at least once.</p>

<h2>7. Handle "Tell Me About Yourself" Well</h2>
<p>Craft a 90-second narrative: past (relevant background), present (what you do now and what you're good at), future (why this role, why now). Don't recite your résumé — tell the story of why you're here.</p>

<h2>8. Know Your Numbers</h2>
<p>Quantify your achievements before the interview. If you managed a budget, know the size. If you grew a team, know by how many. If you hit targets, know the percentages. Numbers make vague claims credible.</p>

<h2>9. Prepare for the Salary Question</h2>
<p>Research market rates on Levels.fyi, Glassdoor, and LinkedIn Salary. Know your target number and your walk-away number. It's fine to say, "Based on my research and experience, I'm looking at [range] — but I'm open to discussing the full package."</p>

<h2>10. Follow Up Within 24 Hours</h2>
<p>Send a brief, specific thank-you email referencing something you discussed in the interview. It takes five minutes and almost no one does it. That's your last opportunity to leave an impression.</p>
    `,
  },
  {
    slug: 'how-to-resign-professionally',
    title: 'How to Resign Professionally and Leave on Good Terms',
    description:
      'Everything you need to know about quitting your job gracefully — from writing your resignation letter to your last day.',
    publishedAt: '2024-12-01',
    readingTime: '6 min read',
    category: 'Career Moves',
    content: `
<h2>Why How You Leave Matters</h2>
<p>The professional world is smaller than it looks. Your manager today is your reference tomorrow, your co-worker becomes a future colleague at another company, and your industry has long memories. Leaving well is just as important as performing well.</p>

<h2>Before You Resign</h2>
<ul>
  <li><strong>Have your next step secured</strong> — Don't hand in notice until you have a signed offer letter or a clear plan.</li>
  <li><strong>Review your contract</strong> — Check your notice period, non-compete clauses, and any equity vesting schedules.</li>
  <li><strong>Prepare a transition plan</strong> — Knowing how you'll hand off your work signals professionalism and goodwill.</li>
</ul>

<h2>The Resignation Conversation</h2>
<p>Always resign in person (or on a video call if remote) before sending a written resignation. Schedule a private meeting with your direct manager. Keep it brief, positive, and firm. Don't be guilted into overstaying your notice if you've made your decision.</p>
<p>A simple script: <em>"I've appreciated my time here and I've learned a lot, but I've decided to take a new opportunity. My last day will be [date]. I'm committed to making this transition as smooth as possible."</em></p>

<h2>The Resignation Letter</h2>
<p>Keep it short and professional. Your resignation letter is a formal document — it doesn't need to explain every reason for leaving. Include:</p>
<ul>
  <li>Your intention to resign</li>
  <li>Your last working day (confirming your notice period)</li>
  <li>A brief, genuine thank-you</li>
  <li>An offer to help with the transition</li>
</ul>
<p>Avoid venting frustrations in writing. Whatever you write becomes a permanent record.</p>

<h2>Working Your Notice Period</h2>
<p>Your reputation during notice is built on how you show up. Be as productive as the first week you joined. Document your processes, train your replacement graciously, and complete handovers thoroughly. Coasting or checking out early is noticed and remembered.</p>

<h2>Exit Interview</h2>
<p>Be honest but diplomatic. You can share genuine constructive feedback without airing grievances. Focus on processes and structures rather than personalities. Anything too harsh risks following you.</p>

<h2>Stay Connected</h2>
<p>Connect on LinkedIn before your last day. Send a brief, warm goodbye email to colleagues you've worked with. These relationships are your professional network — nurture them.</p>
    `,
  },
  {
    slug: 'linkedin-profile-optimization',
    title: 'LinkedIn Profile Optimization: The Complete 2025 Guide',
    description:
      'Optimize every section of your LinkedIn profile to attract recruiters, rank higher in search, and land more opportunities.',
    publishedAt: '2024-12-10',
    readingTime: '10 min read',
    category: 'LinkedIn',
    content: `
<h2>Why LinkedIn Still Dominates Hiring</h2>
<p>Over 87% of recruiters use LinkedIn to evaluate candidates. Your profile is your digital first impression — often seen before your résumé. An optimized profile doesn't just look good; it surfaces in search results and compels people to reach out.</p>

<h2>Profile Photo and Banner</h2>
<p><strong>Photo:</strong> Professional headshot, good lighting, plain background, smiling. It doesn't need to be expensive — a modern phone in good natural light is fine. Profiles with photos get 21× more views.</p>
<p><strong>Banner:</strong> Most people leave this blank. Use it. A simple graphic with your name, title, and a value statement sets you apart instantly. Canva has excellent free templates.</p>

<h2>Headline — The Most Important Line</h2>
<p>Don't just write your job title. Your headline shows up in search results and should communicate your value in plain terms. Instead of "Marketing Manager at Acme," try: "Marketing Manager | Driving B2B Pipeline Growth | SaaS &amp; Tech." Include keywords your target roles use.</p>

<h2>The About Section (Summary)</h2>
<p>Write in first person. The first two lines are visible before "See more" — make them compelling. A strong About section covers:</p>
<ol>
  <li>Who you are and your core expertise</li>
  <li>What you've achieved (with numbers)</li>
  <li>What you're looking for next</li>
  <li>A human touch — something memorable about your approach or values</li>
</ol>
<p>Aim for 3–5 short paragraphs. End with a call to action: "Open to [type of roles] — feel free to reach out."</p>

<h2>Experience Section</h2>
<p>Each role should have 3–5 bullet points. Use the "accomplished X, measured by Y, by doing Z" framework. Every bullet should start with a strong action verb. Quantify wherever possible — revenue, growth percentages, team sizes, timeframes.</p>

<h2>Skills Section</h2>
<p>Add up to 50 skills, prioritizing those most relevant to your target roles. The top 3 featured skills appear prominently — choose them strategically. Endorse colleagues' skills and ask them to endorse yours; reciprocity is the norm.</p>

<h2>Recommendations</h2>
<p>Three to five strong recommendations are worth more than dozens of skill endorsements. Reach out to former managers and close colleagues. Make it easy for them — offer to draft a few bullet points they can edit. Offer to write one for them in return.</p>

<h2>Keywords and Search Optimization</h2>
<p>LinkedIn's search algorithm heavily weights your headline, About section, and job titles. Identify 5–10 keywords for your target role (look at 10 job descriptions and find the common phrases) and make sure they appear naturally throughout your profile.</p>

<h2>Activity and Posting</h2>
<p>Profiles that post content get significantly more visibility. Even 1–2 posts per week on topics in your industry builds authority. Commenting thoughtfully on others' posts is just as effective — and easier.</p>

<h2>The Open to Work Feature</h2>
<p>You can signal you're open to opportunities privately (visible only to recruiters) or publicly (visible to everyone). Use the private setting if you're currently employed and discreetly exploring. Be specific about the roles and locations you're targeting — this improves recruiter match quality.</p>
    `,
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
