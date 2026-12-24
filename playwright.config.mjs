import {defineConfig,devices} from '@playwright/test';
const port=Number(process.env.PORT)||4273;const url='http://127.0.0.1:'+port;
export default defineConfig({testDir:'./tests',testMatch:'e2e.spec.mjs',timeout:120000,expect:{timeout:20000},workers:1,reporter:'list',use:{baseURL:url,navigationTimeout:90000,viewport:{width:1440,height:900},reducedMotion:'reduce'},projects:[
{name:'chromium',use:{...devices['Desktop Chrome'],launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:undefined}},
{name:'firefox',use:{...devices['Desktop Firefox']}},
{name:'webkit',use:{...devices['Desktop Safari']}}
],webServer:{command:'node scripts/serve.mjs',env:{PORT:String(port)},url,reuseExistingServer:false,timeout:60000}});
