const {test,expect}=require('@playwright/test');
for(const width of [320,375,390,430,768])test('viewport '+width,async({page})=>{
 await page.setViewportSize({width,height:844});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.locator('#budgetLeft').waitFor();
 for(const tab of ['home','manage','plan','assets','settings']){
 await page.locator('button[onclick="showTab(\''+tab+'\',this)"]').click();
 await expect(page.locator('#'+tab)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.locator('#themeToggle').click();
 expect(errors).toEqual([]);
});
test('legacy data and transaction persistence',async({page})=>{
 await page.goto('/');
 const date=await page.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
 await page.evaluate(date=>{localStorage.setItem('myBudgetData',JSON.stringify([{id:'legacy',type:'expense',amount:5000,date,category:'식비',memo:'legacy'}]));localStorage.setItem('myBudgetBudgets',JSON.stringify({[date.slice(0,7)]:100000}));},date);
 await page.reload();
 await expect(page.locator('#budgetLeft')).toHaveText('95,000원');
 await page.locator('button[onclick="showTab(\'manage\',this)"]').click();
 await page.locator('#amount').fill('1000');
 await page.locator('#memo').fill('QA');
 await page.locator('#submitBtn').click();
 await page.reload();
 await expect(page.locator('#budgetLeft')).toHaveText('94,000원');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('myBudgetData')).length)).toBe(2);
});