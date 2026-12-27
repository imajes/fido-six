import { D } from "./type"

type ReadingNote = { title: string; body: string }

// Keep the observations with their stories when the reading order changes.
const stories: Record<string, ReadingNote[]> = {
  "86": [
    {
      title: "A steady right edge",
      body: "In Fido Six, all four lines end in the same place, so your eye knows where to turn back.",
    },
    {
      title: "Room under the rug",
      body: "Both g’s in “the rug. Our dog” can hang below the line and still leave “was still outside” clear underneath.",
    },
  ],
  "87": [
    {
      title: "A whole night in one line",
      body: "In Fido Six you can finish the first sentence in one sweep, while Tom Thumb sends you back to the left for “night.”",
    },
    {
      title: "Mind the dot",
      body: "The y in “They” stays up to clear the dot on the i in “bird,” while the y in “my” has room to drop.",
    },
  ],
  "88": [
    {
      title: "Who came down the steps?",
      body: "The lines break in exactly the same places, so you can see what a little space inside the w and m does for “woman.”",
    },
    {
      title: "A close call in “Only”",
      body: "The y in “Only” sits a little higher so its tail stays clear of the capital I on the next line.",
    },
  ],
  "89": [
    {
      title: "A good place to pause",
      body: "Read it out loud. Fido Six takes you to the comma after “there” before you turn the page. In Tom Thumb you turn mid-phrase.",
    },
    {
      title: "Where did I end up?",
      body: "After three lines that end at the same spot, the short “on the floor” lands like a punch line.",
    },
  ],
}

const messages = new Map<string, ReadingNote[]>([
  [
    D.messages[0],
    [
      {
        title: "Who’s taking care of it?",
        body: "The blank line in Fido Six separates the problem from the offer to fix it. In Tom Thumb the offer starts at the end of the second line.",
      },
    ],
  ],
  [
    D.messages[1],
    [
      {
        title: "Which gate did you read?",
        body: "Give the two boards a quick glance. Did you read the same gate on both?",
      },
    ],
  ],
  [
    D.messages[2],
    [
      {
        title: "Room for a pause",
        body: "Fido Six leaves a blank line between the arrival time and the favor. In Tom Thumb the two meet in the middle of a line.",
      },
    ],
  ],
  [
    D.messages[3],
    [
      {
        title: "Is that another m?",
        body: "A sliver of dark between the r and n in “morning” keeps them from running together into a second m.",
      },
    ],
  ],
  [
    D.messages[4],
    [
      {
        title: "Just below zero",
        body: "Fido Six puts the temperature and time side by side, so you can check both in a glance.",
      },
    ],
  ],
  [
    D.messages[5],
    [
      {
        title: "Can you tell the m from the w?",
        body: "Look at the ends of “warm.” Tom Thumb nearly fills them in. Fido Six leaves a valley in the w and two arches in the m.",
      },
    ],
  ],
  [
    D.messages[6],
    [
      {
        title: "A little room between stops",
        body: "Fido Six fits the stops on two lines. I prefer Tom Thumb here. A third line gives “Cedar” and “Lake” more room to breathe.",
      },
    ],
  ],
  [
    D.messages[7],
    [
      {
        title: "How long have I got?",
        body: "Fido Six keeps “Your next meeting” together, but I’d pick Tom Thumb for the way it singles out “in 5 minutes.”",
      },
    ],
  ],
  [
    D.messages[8],
    [
      {
        title: "There’s a catch",
        body: "Fido Six keeps the offer and the condition in view together, with “if it stops raining” on a line of its own.",
      },
      {
        title: "So will I get it back?",
        body: "Tom Thumb makes you wait for the second screen to find out what the weather has to do with your umbrella.",
      },
    ],
  ],
  [
    "The train is late. I'll call Jill at 11.",
    [
      {
        title: "One sentence per line",
        body: "Both leave a blank line after the delay. Fido Six keeps Jill’s name and the time together below it.",
      },
    ],
  ],
  [
    "rerun",
    [
      {
        title: "The same r twice?",
        body: "The second r has a dimmer tip so you can see where it ends and the u begins.",
      },
    ],
  ],
])

export function readingNote(text: string, page: number): ReadingNote | undefined {
  const story = D.chapters.find((chapter) => chapter.text === text)
  return story ? stories[story.id]?.[page] : messages.get(text)?.[page]
}
