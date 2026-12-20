const { loadConfig } = require("./config");
const { createApp } = require("./app");

const config = loadConfig();
const { app } = createApp({ config });

app.listen(config.port, () => {
  const mode = [
    config.generationDemo ? "generation=demo" : "generation=fal",
    config.paymentDemo ? "payment=demo" : "payment=creem"
  ].join(" ");
  console.log(`AI photo templates listening on ${config.appBaseUrl} (${mode})`);
});
