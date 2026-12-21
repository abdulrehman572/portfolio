import {z} from 'zod';
const str=(n=120)=>z.string().trim().min(1).max(n),opt=(n=120)=>z.string().trim().max(n),flag=z.boolean(),id=z.string().regex(/^[a-z][\w-]{0,40}$/);
const link=opt(500).refine(s=>!s||/^#[a-z][\w-]{0,40}$/.test(s)||(/^https:\/\//i.test(s)&&URL.canParse(s)&&!new URL(s).username&&!new URL(s).password),'Use an HTTPS address or a section like #contact');
const image=z.string().regex(/^(?:\/media\/[a-f0-9-]{36}|\/abdul-cinematic.png|\/abdul-rehman.webp)?$/);
const item=z.object({title:str(90),text:str(1400),image,link,label:opt(55)});
const project=z.object({title:str(60),category:str(55),intro:str(260),desc:str(1600),tech:str(200),image,link,demo:z.enum(['pos','logic','sentinel','custom']),result:opt(550)});
const skill=z.object({title:str(55),text:str(550),tools:str(100),icon:z.enum(['Code','Vision','Stack']),link,label:opt(48)});
const step=z.object({title:str(42),text:str(240),label:str(16)});
const shared={id,nav:str(20),visible:flag,menu:flag};
const sections=z.discriminatedUnion('id',[
 z.object({...shared,id:z.literal('top'),first:str(18),last:str(23),role:str(35),specialties:str(120),intro:str(290),image:image.refine(Boolean),alt:str(),status:opt(55),cta:str(34),link:link.refine(Boolean),secondary:opt(30),location:opt(45),scrollLabel:str(30),models:flag,orbits:flag,typing:flag}),
 z.object({...shared,id:z.literal('work'),title:str(90),more:opt(40),button:str(35),discuss:str(50),projects:z.array(project).min(1).max(25)}),
 z.object({...shared,id:z.literal('expertise'),title:str(80),skills:z.array(skill).min(1).max(15)}),
 z.object({...shared,id:z.literal('story'),caption:str(45),steps:z.array(step).length(3)}),
 z.object({...shared,id:z.literal('about'),title:str(85),caption:str(50),bio:str(1300),text:opt(1200),image:image.refine(Boolean),alt:str(),cta:str(42),link:link.refine(Boolean)}),
 z.object({...shared,id:z.literal('contact'),title:str(85),status:opt(65),text:str(400),topics:str(350),submit:str(40),success:str(220),nameLabel:str(40),emailLabel:str(40),topicLabel:str(50),detailsLabel:str(55),placeholder:str(180),form:flag})
]);
const extra=z.object({...shared,id:z.string().regex(/^block-[a-f0-9-]{36}$/),layout:z.enum(['Feature','Cards','Swipe','FAQ','Text']),title:str(85),intro:opt(660),items:z.array(item).min(1).max(16)});
export const schema=z.object({brand:str(16),subbrand:str(16),title:str(110),description:str(250),github:link.refine(s=>s.startsWith('https://')),footer:str(),back:str(40),theme:z.enum(['Cobalt','Arctic','Violet','Mint']),font:z.enum(['Manrope','Inter']),spacing:z.enum(['Airy','Compact']),animation:z.enum(['Cinematic','Gentle','Still']),sections:z.array(z.union([sections,extra])).min(6).max(24)}).refine(d=>new Set(d.sections.map(x=>x.id)).size===d.sections.length&&['top','work','expertise','story','about','contact'].every(k=>d.sections.some(x=>x.id===k))&&d.sections.some(x=>x.visible),'Keep all six original sections and at least one visible.');
const base=(id,nav)=>({id,nav,visible:true,menu:true});
export const seed={
 brand:'Rehman',subbrand:'Digital',title:'Abdul Rehman — Software Engineer',description:'Explore Abdul Rehman’s software projects, from retail checkouts and computer vision to interactive learning. Available for remote projects.',
 github:'https://github.com/abdulrehman572',footer:'Abdul Rehman',back:'Back to top',theme:'Cobalt',font:'Manrope',spacing:'Airy',animation:'Cinematic',
 sections:[
 {...base('top','Home'),first:'Abdul',last:'Rehman',role:'Software Engineer',specialties:'Web, Mobile, AI & Vision, Desktop',intro:'I build checkout systems and camera dashboards. I also teach programming in Pakistan.',image:'/abdul-cinematic.png',alt:'Abdul Rehman wearing a black blazer',status:'Available for work',cta:'Try my projects',link:'#work',secondary:'GitHub',location:'Pakistan',scrollLabel:'Scroll to explore',models:true,orbits:true,typing:true},
 {...base('work','Work'),title:'Selected work',more:'More on GitHub',button:'Open project',discuss:'Discuss a similar project',projects:[
 {demo:'pos',title:'Khubaib POS Pro',category:'Retail software',intro:'A checkout for cashiers and a sales dashboard for shop owners.',desc:'At the counter, the question is “What does this customer owe?” In the back office, it’s “What sold today?” I designed two views around the same sale, so a cashier can focus on the order while the owner reviews stock and reports.',tech:'Full-stack web development',result:'The checkout has to handle a common mistake. If I scan a notebook twice, I should be able to remove one without starting the sale again.',image:'',link:'https://github.com/abdulrehman572/Khubaib-POS-Pro'},
 {demo:'sentinel',title:'Cyber Sentinel Pro',category:'Computer vision',intro:'Check a camera alert without losing sight of the other feeds.',desc:'Switching between windows makes it easy to lose track of which camera triggered an alert. I brought the camera list, viewing area and detection controls into one interface.',tech:'Python · PyQt · OpenCV · YOLO',result:'Each alert keeps the camera name and time together so the operator can find the right feed.',image:'',link:''},
 {demo:'logic',title:'Little Logic Heroes',category:'Interactive learning',intro:'A puzzle game that gives children a hint and another try.',desc:'When I teach programming, a good hint is often more useful than a full solution. This project turns that idea into short puzzles. Each answer gets immediate feedback, and the learner can try again without starting over.',tech:'TypeScript · Interactive interface design',result:'The hint changes with the answer. Choosing 18 and choosing 24 reveal different ways a learner might be reading the pattern.',image:'',link:'https://github.com/abdulrehman572/Little-Logic-Heroes'}]},
 {...base('expertise','Expertise'),title:'What I build',skills:[
 {icon:'Code',title:'Web development',tools:'HTML / CSS / JavaScript / PHP',text:'When a cashier rings up the last notebook, the stock count should drop to zero. I connect checkout, inventory and reporting so shop owners can trust the numbers.',label:'Explore my projects',link:'#work'},
 {icon:'Vision',title:'AI & computer vision',tools:'Python / OpenCV / YOLO',text:'I connect live video with object detection, event history and alerts. Operators can move from an alert to the relevant feed in one workspace.',label:'Explore my projects',link:'#work'},
 {icon:'Stack',title:'Desktop & mobile apps',tools:'PyQt / Kotlin / Firebase',text:'I build Windows tools and Android apps around the actions people repeat, from reviewing a camera feed to saving a diary entry.',label:'Browse my repositories',link:'https://github.com/abdulrehman572'}]},
 {...base('story','Process'),caption:'How I build a checkout',steps:[
 {label:'Discover',title:'Follow one sale.',text:'I trace a sale from the first scan to the receipt. Where does the cashier check the price? What happens if an item gets scanned twice?'},
 {label:'Build',title:'Scan it twice.',text:'We scan a notebook twice and remove one. If the cashier has to cancel the sale to fix that mistake, I change the design.'},
 {label:'Deliver',title:'Check the till.',text:'One notebook sold should mean one less in stock. I check the receipt, the inventory count and the sales report before handing over the software.'}]},
 {...base('about','About'),caption:'About me',title:'I teach, too.',bio:'When a student gets stuck on a loop, I ask them to walk me through one pass, line by line. That usually tells us where I skipped a step.',text:'I use the same approach with a cashier trying a new checkout. I watch them ring up a sale. If they have to ask how to change a quantity, that’s the part I redesign.',image:'/abdul-rehman.webp',alt:'Abdul Rehman',cta:'Let’s work together',link:'#contact'},
 {...base('contact',"Let's talk"),title:'What are you working on?',status:'Available for remote work',text:'Tell me who will use it and where they get stuck today. If you have a deadline, include that too.',topics:'Website or web app, AI or computer vision, Desktop or mobile app, Other collaboration',submit:'Send inquiry',success:'Thanks for reaching out. Your message is in my inbox.',nameLabel:'Your name',emailLabel:'Email address',topicLabel:'What do you need?',detailsLabel:'Project details',placeholder:'What should the first version do?',form:true}
 ]};
export const options=s=>s.split(',').map(x=>x.trim()).filter(Boolean).slice(0,12);
export const publishedView=d=>({...d,sections:d.sections.filter(x=>x.visible)});

