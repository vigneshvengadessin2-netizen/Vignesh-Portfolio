export interface ProjectWorkflowStep {
  title: string;
  body: string;
  note?: string;
}

export interface ProjectImageBlock {
  src: string;
  alt: string;
  caption?: string;
  wide?: boolean;
}

export interface ProjectCaseStudy {
  problemIntro: string;
  problemList: string[];
  problemOutro: string;
  idea: string;
  part1Steps: ProjectWorkflowStep[];
  part1Quote: string;
  part2Intro: string;
  part2PositiveNote: string;
  part2Bonus: string;
  part2Image: ProjectImageBlock;
  part3Intro: string;
  part3Steps: string[];
  part3Image: ProjectImageBlock;
  freePlanNote: string;
  results: string[];
  learnings: string[];
  authorNote: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  publishedAt: string;
  shortDescription: string;
  category: string;
  tags: string[];
  coverImage: string;
  coverThumb?: string;
  coverAlt: string;
  result: string;
  caseStudy: ProjectCaseStudy & { images?: ProjectImageBlock[] };
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'gmb-automation',
    slug: 'how-i-automated-gmb',
    title: "How I automated a client's Google Business Profile",
    publishedAt: '2026-12-01',
    shortDescription:
      '1,100 old reviews to answer, daily replies to manage, and weekly posts to publish. Here is how I solved all three with custom tools and automation.',
    category: 'Automation',
    tags: [
      'Google Business Profile',
      'Make.com',
      'Vibe Coding',
      'Groq API',
      'Google Sheets',
      'Telegram',
    ],
    coverImage: '/images/gmb-automation.png',
    coverThumb: '/images/gmb-automation-thumb.webp',
    coverAlt:
      'Hand-drawn pencil sketch of a friendly robot stamping replies on a conveyor belt of Google reviews, sorting happy reviews to a thumbs-up and unhappy reviews to a phone alert.',
    result: '1,100 reviews replied to in 15 hours',
    caseStudy: {
      problemIntro: "Managing a client's Google Business Profile came with three challenges:",
      problemList: [
        'Daily reviews: The profile received 5 to 10 new reviews every day, and each one needed a reply.',
        'Weekly posts: We planned 3 GMB posts every week for two clients.',
        'The old review backlog: My manager asked me to reply to every old review as well. When I checked the profile, I was shocked to find around 1,100 reviews waiting for a reply.',
      ],
      problemOutro: 'The first two were routine work. The third looked impossible.',
      idea: "There are many tools that could have handled this. I chose a different approach. I don't know if it was the best way, but it worked, and I finished all 1,100 replies in 15 hours.",
      part1Steps: [
        {
          title: 'Step 1: Getting the data',
          body: 'I used Google Takeout to export the business profile data. The reviews came as a JSON file with the date, rating, review text, and reviewer name. I gave the file to Claude and asked it to convert it into an Excel sheet, sorted from newest to oldest.',
        },
        {
          title: 'Step 2: Finding the bottleneck',
          body: 'Copying and pasting each reply took about 20 to 25 seconds. Across 1,100 reviews, that is a lot of hours. My goal was to bring it down to 5 seconds per review.',
        },
        {
          title: 'Step 3: Building my own tool',
          body: "I vibe coded a small app that imports the sheet. I split my screen in two: Left side: the live Google reviews. Right side: the tool I built. Because the sheet was sorted newest to oldest, the reviewer's name and review in the tool always matched the review on the left. All I had to do was press C, a shortcut I created, and paste the reply. This brought each reply down to about 5 seconds, and I finished this phase in 4 hours.",
        },
        {
          title: 'Step 4: The 200 missing reviews',
          body: "About 200 reviews were still unanswered because Takeout had not exported them. I couldn't extract them directly, but I still needed them in my sheet. So I built a second tool: an auto-scroll screenshot tool. I click Start, and it scrolls through the reviews, takes screenshots, and saves them to a folder. I uploaded those screenshots to Claude, which read the data and gave me the missing reviews. With that, I replied to all 1,100 reviews.",
        },
      ],
      part1Quote:
        "There may be better ways to do this. This is simply what worked for me, and I'm not saying everyone should follow it.",
      part2Intro:
        'Clearing the backlog was only half of the job. I needed to make sure it never piled up again. I built a Make.com scenario that works like this:',
      part2PositiveNote:
        'Why Groq? I used it because it is free. If you have access to the Claude API or another LLM, it will give you better results.',
      part2Bonus:
        'Using the GMB data from Google Takeout, the team can build a dashboard with Claude. It shows how many negative reviews we receive each month and the reasons behind them. That gives us real insight into what to improve.',
      part2Image: {
        src: '/images/gmb-review-replies-workflow.png',
        alt: 'Make.com scenario for automating daily Google Business Profile review replies using a Router for positive AI replies via HTTP/Groq and negative alerts via Telegram, logged to Google Sheets.',
        caption:
          'My Make.com scenario for review replies: Watch Reviews, Router (Positive goes to AI reply, Negative goes to Telegram), then logged in Google Sheets.',
      },
      part3Intro:
        'I built a single Make.com scenario that handles posts for two clients, using a separate sheet for each.',
      part3Steps: [
        'I upload a batch of posts to the sheet, with the photo, description, and button type.',
        'When the scheduled date arrives, the post is published automatically.',
        'The sheet updates to "Posted", so I can check at any time that everything is working.',
      ],
      part3Image: {
        src: '/images/gmb-posts-workflow.png',
        alt: 'Make.com scenario for automating scheduled Google Business Profile posts for two clients from separate Google Sheets.',
        caption:
          'One Make.com scenario, two clients: the Router splits into two branches, each reads its own sheet, checks the date, posts to Google Business Profile, and updates the row.',
      },
      freePlanNote:
        "Everything in this project runs on Make.com's free plan, which has some limits: only 2 active scenarios at a time and 1,000 credits per month. For a task like GMB, this is enough. I used one scenario for review replies and one for posts, and the posts scenario covers both clients using separate sheets. If your volume grows, you can move to a paid plan later.",
      results: [
        '1,100 old reviews replied to within 15 hours',
        '4-5 star reviews are replied to automatically, with no manual work',
        '1-3 star reviews reach my phone instantly through Telegram, with a copy to the sales team',
        'Monthly negative review trends and their reasons can be tracked through a dashboard',
        'Weekly posts for two clients run on schedule from one scenario',
        'Every action is logged in Google Sheets',
      ],
      learnings: [
        "You don't always need the perfect tool. Sometimes building a small custom tool is faster.",
        'Cutting a repetitive task from 25 seconds to 5 seconds changes the whole scale of what is possible.',
        'Automation should know its limits. Positive reviews can be automated, but negative ones deserve a human reply.',
        'Vibe coding turns ideas into working tools in hours, not days.',
      ],
      authorNote:
        "I'm not an expert. I'm just exploring and learning. If you find something wrong or something that could be improved, please tell me. And if you liked this project, let me know.",
    },
  },
];
