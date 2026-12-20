---
title: "Where do your 4,096 tokens go?"
description: "What instructions, tools and schemas cost in Apple’s on-device model."
date: 2027-01-02
---

A session with Apple's on-device model has a window of 4,096 tokens. That sounds like plenty for an app that sends short prompts, until a request throws because the window is full.

The prompt is often the smallest thing in there. The window also holds your instructions, your tool descriptions, your output format and everything said so far, and it needs room for the answer.

I wanted to see what each of those costs, so I measured a small demo app with [Brim](https://brim.bar), my menu bar meter for the context window. The numbers are from an iOS 27.2 simulator on macOS 27.0.1. The Simulator uses the Mac's model, so yours may differ. The proportions are the interesting part.

## One small request

The app asks for a recipe, as a `@Generable` type with four properties:

> Create a simple weeknight pasta recipe for two people.

The input was 241 tokens:

| Part | Tokens |
|---|---|
| Output format | 167 |
| Instructions | 54 |
| Everything else, the prompt included | 20 |

The instructions are a single sentence, "You write recipes for home cooks." The output format is the largest part by far, and you never see it, because the framework writes it from your type. Each property name and each `@Guide` description is in there.

## Leaving the schema out

You can tell the framework not to send it:

```swift
try await session.respond(
    to: prompt,
    generating: Recipe.self,
    includeSchemaInPrompt: false
)
```

The response still has to match the type. The input fell from 241 tokens to 74, which is exactly the 167 that the format took.

But the window holds the response too, and that changed:

| | Input | Response | Window used |
|---|---|---|---|
| Schema in the prompt | 241 | 77 | 318 |
| Schema left out | 74 | 173 to 209 | 247 to 283 |

I ran each one three times. With the schema, the response was 77 tokens every time, a short recipe with three ingredients and four brief steps. Without it, the recipes were longer, and the one I read was better. I'd saved 167 tokens of input, but only 35 to 71 tokens of the window.

That's one prompt and one type, so I wouldn't make a rule of it. But measure the whole request and not only its input, and read the answers as well.

## What tools cost

The next session has two tools, one for the weather and one that converts temperatures. Each has a one-sentence description and one argument. Together they took 269 tokens, more than four times as much as the instructions.

They're sent whether or not the model uses them. That's 7% of the window gone before anyone has asked anything. With ten tools of that size, it would be about a third.

## One question, three runs of the model

I asked that session whether tomorrow is a good day for a picnic in Lisbon, with the temperature in Fahrenheit. It's a single call to `respond`, but the model ran three times:

| Run | Input | Output |
|---|---|---|
| Asks for the weather | 358 | 20 |
| Asks for the conversion | 415 | 19 |
| Answers | 454 | 27 |
| **Total** | **1,227** | **66** |

Each run reads everything again: the instructions, the tools, the question, and the calls and results so far.

This matters if you use `session.usage` to see how full the window is. It adds the runs up, so it gave 1,293 tokens for this request. The session was actually holding 481, which is the last run's input and output. The total tells you how much work the model did. To know how much room is left, you need the last run.

The same goes for a conversation, because `usage` keeps adding up from one request to the next.

## Conversations mostly repeat themselves

In a chat of five short questions about a weekend in Lisbon, the input grew with every turn:

| Turn | Input | Response |
|---|---|---|
| 1 | 89 | 39 |
| 2 | 143 | 35 |
| 3 | 187 | 45 |
| 4 | 242 | 39 |
| 5 | 299 | 37 |

By the fifth question, 281 of the 299 tokens were what the session already held. That's fine at this size, since the whole chat used 8% of the window. But each long answer is paid for again on every turn after it, so "Keep answers under 80 words" in the instructions does more than tidy up the interface.

## The prompt fits, and the answer doesn't

To see a session overflow, I sent it 12 lines of sensor logs over and over, asking for a summary and allowing up to 400 tokens for each answer. Each prompt is about 1,800 characters, or 679 tokens. Timestamps and IDs take more tokens than ordinary prose.

| Request | Input | Response | Window used |
|---|---|---|---|
| 1 | 738 | 400 | 1,138 |
| 2 | 1,817 | 400 | 2,217 |
| 3 | 2,896 | 400 | 3,296 |
| 4 | about 3,975 | – | overflowed at 4,097 |

The fourth prompt fitted, with about 120 tokens to spare. The model started to answer and ran out of room partway through. It took about 20 seconds to fail.

So it isn't enough to check that your prompt fits. Leave room for the answer, and if you set `maximumResponseTokens`, that's the room to leave.

Be careful where you get the size of the window, too. On this Mac, the framework's log gives a context size of 8,192, but the error came at 4,096. `SystemLanguageModel.default.contextSize` gives the one that counts.

## What I'd do about it

- **Count what's fixed first.** Instructions, tools and the output format go with every request. From iOS 26.4, `tokenCount(for:)` on `SystemLanguageModel` counts each of them.
- **Give each session only the tools it needs.** A shorter description helps, but leaving a tool out helps more.
- **Treat property names and `@Guide` descriptions as part of the prompt.** They're sent with it.
- **Cap the answers,** in the instructions or with `maximumResponseTokens`. Each one stays in the window.
- **Start a new session before you have to.** Carry over a short summary instead of the whole conversation. It's much nicer to do at 70% than in an error handler.
- **Measure again when you change something.** A new tool or a longer description looks harmless in a diff.

## Measuring your own app

You can do most of this with `tokenCount(for:)` and some logging. If you'd rather not add anything to your app, that's what I built [Brim](https://brim.bar) for. It's free and open source, and there's a command for scripts too:

```sh
brim run com.example.Chat --requests 3 --max-context 75%
```

This launches your app, waits for three requests and fails if a session goes over three quarters of its window.
