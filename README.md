# Smart Bill AI

**An independent household bill explainer.** Read electricity bills and shopping receipts in English, Hindi or Marathi, and see where the money goes.

**[Try the live demo](https://smartbill-ai.playfulseal33.chatgpt.site/)** · **[Facebook product launch](https://www.facebook.com/share/p/1SAEJbAYko/)**

## What you can do

- **Electricity:** Read a bill, see energy, fixed, wheeling and other charges, and compare the extracted sum with the printed total.
- **Shopping:** Review and edit extracted items, see spending by category, and compare the receipt with a trip budget.
- **Appliance planner:** Compare two usage scenarios using editable watts, daily hours, billing days and energy rate. These are estimates, not actual appliance readings.

Start with a sample, paste text, or choose a PDF, PNG or JPG. No Gemini key is required. The hosted ChatGPT sign-in is optional for the public demo and is handled by the host, not by a password form in this project.

## Run locally

Open the checkout in Antigravity or another editor. From this folder, run:

```bash
python -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. For the calculation tests, run `node test.mjs`.

## Privacy and accuracy

Bill contents are processed in the browser. Reader code and models are downloaded when needed. The photo reader currently targets clear, printed English text. Always check extracted amounts against the original, especially on unusual layouts. A difference is not proof of a billing error.

## Facebook launch

The public Facebook Page is the campaign’s home. The [launch post](https://www.facebook.com/share/p/1SAEJbAYko/) introduces the live demo using an illustrative bill. Planned follow-ups show the electricity breakdown and shopping-budget check. This is an organic product launch, not a paid ad campaign.

Smart Bill AI is an independent prototype, not a government or utility service.
