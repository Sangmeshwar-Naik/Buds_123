# Using this project in Google Antigravity

## Set up (once)
1. Install Node.js 22 (or 20.19+).
2. Unzip, then in Antigravity choose **Open Folder** and pick the `aurix` folder.
3. Accept the recommended extensions (optional, editor comfort only).
4. For the agent to test in a browser, install the **Antigravity Browser Extension** from the Chrome Web Store when Antigravity asks. The site itself needs no extension.
5. In the terminal: `npm install` then `npm run dev`.

The agent picks up `AGENTS.md` (project rules) and the two skills in `.agents/skills/`.

## Prompts to paste into the agent

**Start and test**
> Install dependencies, start the dev server and use the verify-site skill. Report anything that fails before changing code.

**Use your own products**
> Replace the products in src/data.ts with this list: [name, type, price, battery, features]. Use the add-product skill and keep every feature working.

**Use real photos**
> I put product photos in public/products/. Show them in the shop, bag and compare table, and keep the 3D viewer for quick view.

**More motion**
> Add a scroll-driven section where one earbud turns to show each of 3 features. Use Three.js from src/lib/models.ts, pause it off screen and respect reduced motion.

**Real payments**
> Plan a small Node backend for orders with Razorpay in test mode. Keys stay on the server, and payment signatures are verified there. Show me the plan before writing code.

**Publish**
> Build the site and give me step-by-step instructions to deploy the dist folder to Netlify or Vercel.

**Speed**
> Split Three.js into a lazy-loaded chunk so text appears first, then measure load time before and after.
