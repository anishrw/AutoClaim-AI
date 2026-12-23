# AutoClaim AI

AutoClaim helps drivers prepare for an insurance call. Open the planner without signing in, collect incident details and photos, and compare a repair quote with a policy deductible. Download notes as text or use the print dialog to save a PDF with the photos.

## Check photos for visible damage

Choose **Check photos with AI** or go to **Damage photos** in the planner. Add a well-lit close-up and select **Check damage with AI**. Pictures are processed in the browser. Select a finding to isolate its box. A photo can have missed or incorrect labels.

Confirm a single matching repair scope and, for bodywork, the vehicle group. The estimate is a published Austin-area range for that scope. It is saved alongside your notes. A written repair quote remains a separate input. Unsupported damage, unknown bodywork makes and unmatched photos get no automatic dollar figure.

This is a noncommercial research preview. See [model, pricing sources and real-photo evaluation](docs/photo-assessment.md) before considering deployment.

## Try the planner

1. From the home page, choose **Start my plan** or jump to a specific task. Every field is optional.
2. Add incident details and up to eight JPG, PNG or WebP photos, up to 10 MB each. The planner keeps the draft in the current tab. Keep the original files.
3. Enter a repair quote and the applicable deductible. A $1,670 quote with a $500 deductible leaves $1,170 above the deductible, assuming the full amount is covered and one deductible applies. The insurer determines payment.
4. Follow the call checklist and write down answers. Save before navigating away. Text exports list filenames. Print or save a PDF to include the pictures.

Photo analysis is optional. The planner cannot confirm coverage or submit claims. Community examples are fictional. Use synthetic data for demonstrations. The optional account pages use Firebase and cache profile details separately in the browser. Signing in does not save a plan.

## Original hackathon work

**May–August 2025 · State Farm Hackathon participant, June 2025**

I fine-tuned a ResNet model in PyTorch on 200 annotated accident images. In our evaluation, it identified damaged vehicle components with 91% accuracy. I also built a GraphQL feed backed by DynamoDB that let reviewers filter 118 claims by type, cost and ZIP code.

Those results describe the original hackathon work. This Next.js application does not include a deployed inference service or a working connection to that GraphQL feed.

## Local development

Use Node.js 24 and pnpm with the committed lockfile. Keep the server on loopback for local evaluation. The guest planner does not need an OpenAI key or Firebase account. The first build or dev run needs network access to download and verify the model.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec tsc --noEmit
node --experimental-test-coverage --test tests/*.test.mjs
pnpm build
pnpm exec next start -H 127.0.0.1 -p 3000
```

Open [the local app](http://127.0.0.1:3000). To run the browser suite in another terminal, make Playwright resolvable locally or via NODE_PATH and have Google Chrome installed. Run `node --test --test-concurrency=1 tests/*.test.cjs`. Set AUTOCLAIM_URL for another port and SCREENSHOTS to an existing directory to capture test images.

See the [engineering report](docs/claim-planner.md) for implementation details, verification and release limitations.
