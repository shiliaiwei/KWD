
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use std::cell::RefCell;
use std::collections::HashSet;
use serde_json::Value;

thread_local!{
 static SIGNS: RefCell<Vec<Value>> = RefCell::new(vec![]);
 static VERSIONS: RefCell<Value> = RefCell::new(Value::Null);
 static QUERY: RefCell<String> = RefCell::new(String::new());
 static CATEGORY: RefCell<String> = RefCell::new("all".into());
 static SAVED_ONLY: RefCell<bool> = RefCell::new(false);
 static PAGE: RefCell<usize> = RefCell::new(1);
 static SAVED: RefCell<HashSet<String>> = RefCell::new(HashSet::new());
 static NAV_PANEL: RefCell<String> = RefCell::new(String::new());
 static SETTINGS_SELECTED: RefCell<bool> = RefCell::new(false);
 static SHOW_EN: RefCell<bool> = RefCell::new(true);
 static REDUCE: RefCell<bool> = RefCell::new(false);
}
const PAGE_SIZE:usize=24;
const CATS:[(&str,&str);15]=[("Warning Signs","សញ្ញាព្រមាន"),("Prohibitory Signs","សញ្ញាហាមឃាត់"),("Informative Signs","សញ្ញាផ្តល់ព័ត៌មាន"),("Supplementary Signs","សញ្ញាបន្ថែម"),("Longitudinal Markings","គំនូសតាមបណ្តោយ"),("Temporary Signs","សញ្ញាបណ្តោះអាសន្ន"),("Traffic Lights","ភ្លើងសញ្ញាចរាចរណ៍"),("Priority Signs","សញ្ញាអាទិភាព"),("Sign Posts","បង្គោលសញ្ញា"),("Other Road Markings","គំនូសផ្លូវផ្សេងៗ"),("Arrows Markings","គំនូសព្រួញ"),("Street Name Signs","ស្លាកឈ្មោះផ្លូវ"),("Traffic Police Signals","សញ្ញានគរបាលចរាចរណ៍"),("Buildup Area Boundary Signs","សញ្ញាព្រំប្រទល់ទីប្រជុំជន"),("Transverse Markings","គំនូសកាត់ទទឹង")];
fn win()->web_sys::Window{web_sys::window().unwrap()}
fn doc()->web_sys::Document{win().document().unwrap()}
fn esc(s:&str)->String{s.replace('&',"&amp;").replace('<',"&lt;").replace('>',"&gt;").replace('"',"&quot;").replace('\'',"&#39;")}
fn g<'a>(v:&'a Value,p:&str)->&'a str{v.pointer(p).and_then(|x|x.as_str()).unwrap_or("")}
fn label(group:&str)->&str{CATS.iter().find(|(k,_)|*k==group).map(|(_,v)|*v).unwrap_or(group)}
fn icon(name:&str)->String{
 let p=match name{
  "bookmark"=>"<path d='M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z'/>",
  "search"=>"<circle cx='10.8' cy='10.8' r='6.8'/><path d='m16 16 5 5'/>",
  "left"=>"<path d='m14.5 5-7 7 7 7M8 12h13'/>",
  "right"=>"<path d='m9.5 5 7 7-7 7M16 12H3'/>",
  "text"=>"<path d='M5 6h14M5 11h14M5 16h8'/>",
  "spark"=>"<path d='M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z'/>",
  "braces"=>"<path d='M8 4c-2 0-3 1-3 3v3c0 1-.5 2-2 2 1.5 0 2 1 2 2v3c0 2 1 3 3 3M16 4c2 0 3 1 3 3v3c0 1 .5 2 2 2-1.5 0-2 1-2 2v3c0 2-1 3-3 3'/>",
  "copy"=>"<rect x='8' y='8' width='12' height='12' rx='2'/><path d='M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3'/>",
  "check"=>"<path d='m4 12 5 5L20 6'/>",
  "download"=>"<path d='M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3'/>",
  "grid"=>"<rect x='3' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='3' width='7' height='7' rx='1.5'/><rect x='3' y='14' width='7' height='7' rx='1.5'/><rect x='14' y='14' width='7' height='7' rx='1.5'/>",
  "menu"=>"<path d='M5 7h14M5 12h14M5 17h14'/>",
  "gear"=>"<circle cx='12' cy='12' r='3'/><path d='M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1'/>",
  _=>"<path d='M4 15h16l-2-6H6l-2 6Zm2 0v3m12-3v3M8 9l2-4h4l2 4'/><circle cx='7' cy='15' r='1'/><circle cx='17' cy='15' r='1'/>"
 };
 format!("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>{p}</svg>")
}
fn code_span(role:&str,v:&str)->String{format!("<span class='code-{role}'>{}</span>",esc(v))}
fn highlight_json(value:&str)->String{
 let chars:Vec<char>=value.chars().collect();let mut out=String::new();let mut i=0;
 while i<chars.len(){
  let start=i;
  if chars[i]=='"'{i+=1;while i<chars.len(){if chars[i]=='\\'{i+=2;continue}let c=chars[i];i+=1;if c=='"'{break}}
   let mut f=i;while f<chars.len()&&chars[f].is_whitespace(){f+=1}
   let role=if f<chars.len()&&chars[f]==':'{"key"}else{"string"};
   out.push_str(&code_span(role,&chars[start..i.min(chars.len())].iter().collect::<String>()));
  }else if chars[i].is_ascii_digit()||(chars[i]=='-'&&i+1<chars.len()&&chars[i+1].is_ascii_digit()){
   i+=1;while i<chars.len()&&"0123456789.eE+-".contains(chars[i]){i+=1}
   out.push_str(&code_span("number",&chars[start..i].iter().collect::<String>()));
  }else if chars[i].is_alphabetic(){
   i+=1;while i<chars.len()&&chars[i].is_alphabetic(){i+=1}
   let w:String=chars[start..i].iter().collect();
   if ["true","false","null"].contains(&w.as_str()){out.push_str(&code_span("keyword",&w))}else{out.push_str(&esc(&w))}
  }else if "{}[]:,".contains(chars[i]){out.push_str(&code_span("punctuation",&chars[i].to_string()));i+=1}
  else{out.push_str(&esc(&chars[i].to_string()));i+=1}
 }out
}
fn highlight_prompt(value:&str)->String{
 let chars:Vec<char>=value.chars().collect();let mut out=String::new();let mut i=0;
 while i<chars.len(){let start=i;
  if chars[i]=='"'{i+=1;while i<chars.len(){if chars[i]=='\\'{i+=2;continue}let c=chars[i];i+=1;if c=='"'{break}}
   out.push_str(&code_span("string",&chars[start..i.min(chars.len())].iter().collect::<String>()));
  }else if chars[i].is_ascii_digit(){i+=1;while i<chars.len()&&(chars[i].is_ascii_digit()||chars[i]=='.'){i+=1}
   out.push_str(&code_span("number",&chars[start..i].iter().collect::<String>()));
  }else if ":;,()".contains(chars[i]){out.push_str(&code_span("punctuation",&chars[i].to_string()));i+=1}
  else if chars[i].is_alphabetic(){i+=1;while i<chars.len()&&chars[i].is_alphabetic(){i+=1}
   let w:String=chars[start..i].iter().collect();
   if ["SCENE","CHARACTERS","NEGATIVE"].contains(&w.as_str()){out.push_str(&code_span("keyword",&w))}else{out.push_str(&esc(&w))}
  }else{out.push_str(&esc(&chars[i].to_string()));i+=1}
 }out
}
fn image_url(sign:&Value)->String{
 let f=g(sign,"/sign_metadata/media/primary_image_code");
 VERSIONS.with(|v|{let v=v.borrow();let ver=v.get(f).and_then(|x|x.as_i64()).unwrap_or(0);
 format!("https://res.cloudinary.com/dpgivqzrl/image/upload/v{ver}/{f}")})
}
fn set_meta(title:&str,desc:&str,href:&str){
 doc().set_title(title);
 if let Ok(Some(el))=doc().query_selector("meta[name='description']"){let _=el.set_attribute("content",desc);}
 if let Ok(Some(el))=doc().query_selector("link[rel='canonical']"){let _=el.set_attribute("href",&format!("https://weikwd.pages.dev{href}"));}
}
fn storage_get(k:&str)->Option<String>{win().local_storage().ok().flatten().and_then(|s|s.get_item(k).ok().flatten())}
fn storage_set(k:&str,v:&str){if let Ok(Some(s))=win().local_storage(){let _=s.set_item(k,v);}}
fn apply_settings(){
 let root=doc().document_element().unwrap();
 SHOW_EN.with(|v|{let _=root.class_list().toggle_with_force("hide-english-names",!*v.borrow());});
 REDUCE.with(|v|{let _=root.class_list().toggle_with_force("reduce-motion",*v.borrow());});
}
fn nav_markup()->String{return String::new();#[allow(unreachable_code)]{
 let on_home=win().location().pathname().unwrap_or_default()=="/";
 let saved_only=SAVED_ONLY.with(|v|*v.borrow());
 let panel_name=NAV_PANEL.with(|v|v.borrow().clone());
 let settings_selected=SETTINGS_SELECTED.with(|v|*v.borrow());
 let show_en=SHOW_EN.with(|v|*v.borrow());let reduce=REDUCE.with(|v|*v.borrow());
 let panel=match panel_name.as_str(){
  "menu"=>format!("<div class=\"quick-popover\" id=\"quick-menu\" role=\"group\" aria-label=\"ម៉ឺនុយ\"><a href=\"/\" class=\"quick-menu-link\">ទំព័រដើម</a><a href=\"/privacy/\" class=\"quick-menu-link\">គោលការណ៍ឯកជនភាព</a><button type=\"button\" class=\"quick-menu-link\" data-action=\"nav-settings\">{}<span>ការកំណត់</span></button></div>",icon("gear")),
  "settings"=>format!("<div class=\"quick-popover quick-settings\" id=\"quick-settings\" role=\"group\" aria-label=\"ការកំណត់\"><h2>ការកំណត់</h2><button type=\"button\" class=\"quick-setting\" data-action=\"toggle-english\" aria-pressed=\"{show_en}\"><span>បង្ហាញអត្ថបទអង់គ្លេស</span><span class=\"quick-switch\" aria-hidden=\"true\"></span></button><button type=\"button\" class=\"quick-setting\" data-action=\"toggle-motion\" aria-pressed=\"{reduce}\"><span>កាត់បន្ថយចលនា</span><span class=\"quick-switch\" aria-hidden=\"true\"></span></button><button type=\"button\" class=\"quick-menu-link quick-back\" data-action=\"nav-back\">{}<span>ត្រឡប់ទៅម៉ឺនុយ</span></button></div>",icon("left")),
  _=>String::new()
 };
 format!("<nav class=\"quick-nav\" id=\"quick-nav\" aria-label=\"ផ្លូវកាត់\">{panel}<div class=\"quick-pill\"><a href=\"/\" class=\"quick-action {}\" aria-label=\"ទំព័រដើម\" title=\"ទំព័រដើម\">{}</a><button type=\"button\" class=\"quick-action {}\" data-action=\"saved-only\" aria-pressed=\"{saved_only}\" title=\"សញ្ញាដែលបានរក្សាទុក\">{}</button><button type=\"button\" class=\"quick-action {}\" data-action=\"nav-menu\" aria-expanded=\"{}\" title=\"{}\">{}</button></div></nav>",
  if on_home&&!saved_only{"is-current"}else{""},icon("grid"),
  if on_home&&saved_only{"is-current"}else{""},icon("bookmark"),
  if settings_selected{"is-settings"}else{""},!panel_name.is_empty(),
  if settings_selected{"ការកំណត់"}else{"ម៉ឺនុយ"},icon(if settings_selected{"gear"}else{"menu"}))
}
}fn render_nav(){if let Some(el)=doc().get_element_by_id("quick-nav"){el.set_outer_html(&nav_markup());}}
fn home(){
 set_meta("សុវត្ថិភាពចរាចរណ៍ | WEI","សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។","/");
 let total=SIGNS.with(|s|s.borrow().len());
 let mut cats=format!("<button class='category-chip selected' type='button' data-action='category' data-category='all' aria-pressed='true'>ទាំងអស់ <span class='number'>{total}</span></button>");
 for (group,translation) in CATS{
  let count=SIGNS.with(|s|s.borrow().iter().filter(|x|g(x,"/sign_metadata/sub_group")==group).count());
  cats.push_str(&format!("<button class='category-chip' type='button' data-action='category' data-category='{}' aria-pressed='false' title='{}'>{} <span class='number'>{count}</span></button>",esc(group),esc(group),esc(translation)));
 }
 let query=QUERY.with(|v|v.borrow().clone());
 let html=format!(r#"<main><header class="topbar"><a href="/" class="wordmark" lang="en" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span><span class="brand-road" aria-hidden="true"></span></a><a href="/?saved=1" class="saved-link" aria-label="សញ្ញាដែលបានរក្សាទុក" title="សញ្ញាដែលបានរក្សាទុក"><svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z'/></svg></a></header>
 <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><h1 id="hero-title">សុវត្ថិភាពចរាចរណ៍ <span class="number">{total}</span></h1><div class="hero-facts"><span><strong class="number">{total}</strong> សញ្ញា</span><span><strong class="number">15</strong> ប្រភេទ</span></div></div></section>
 <section class="catalog" id="catalog"><div class="catalog-controls"><div class="search-field">{}<input type="search" id="sign-search" value="{}" placeholder="ស្វែងរកសញ្ញា ឬលេខកូដ" aria-label="ស្វែងរកសញ្ញាចរាចរណ៍"></div><div class="control-actions"><span class="result-count"></span></div></div>
 <div class="category-list" role="group" aria-label="ចម្រោះតាមប្រភេទសញ្ញា">{cats}</div>
 <span id="catalog-count" hidden></span><div id="catalog-results"></div></section></main>{}"#,icon("search"),esc(&query),nav_markup());
 doc().get_element_by_id("app").unwrap().set_inner_html(&html);
 render_catalog();
}
fn page_button(value:i64,text:&str,label:&str,disabled:bool,current:bool)->String{
 format!("<button class='pagination-button {}' type='button' data-action='page' data-page='{value}' aria-label='{}' {} {}>{text}</button>",if current{"is-current"}else{""},esc(label),if current{"aria-current='page'"}else{""},if disabled{"disabled"}else{""})
}
fn render_catalog(){
 let needle=QUERY.with(|v|v.borrow().trim().to_lowercase());
 let category=CATEGORY.with(|v|v.borrow().clone());
 let saved_only=SAVED_ONLY.with(|v|*v.borrow());
 let filtered:Vec<Value>=SIGNS.with(|s|s.borrow().iter().filter(|sign|{
  let code=g(sign,"/sign_metadata/topic_code");
  (!needle.is_empty()||category=="all"||g(sign,"/sign_metadata/sub_group")==category)&&(!saved_only||SAVED.with(|x|x.borrow().contains(code)))&&(needle.is_empty()||needle.split_whitespace().all(|word|[code,g(sign,"/sign_metadata/name_km"),g(sign,"/sign_metadata/name_en"),g(sign,"/sign_metadata/sub_group"),label(g(sign,"/sign_metadata/sub_group")),g(sign,"/sign_metadata/description_km"),g(sign,"/sign_metadata/description_en")].iter().any(|x|x.to_lowercase().contains(word))))
 }).cloned().collect());
 let mut filtered=filtered;
 if needle.is_empty()&&category=="all"&&!saved_only{
  let mut seed=(js_sys::Date::now() as u64)^0x9e3779b97f4a7c15;
  for i in (1..filtered.len()).rev(){seed^=seed<<13;seed^=seed>>7;seed^=seed<<17;let j=(seed%((i+1) as u64)) as usize;filtered.swap(i,j);}
 }else if needle.is_empty(){filtered.sort_by_key(|x|CATS.iter().position(|(k,_)|*k==g(x,"/sign_metadata/sub_group")).unwrap_or(99));}
 else{filtered.sort_by_key(|x|{let name=g(x,"/sign_metadata/name_en").to_lowercase();let code=g(x,"/sign_metadata/topic_code").to_lowercase();
  if name==needle||code==needle{0}else if name.starts_with(&needle){1}else if name.contains(&needle){2}else if code.contains(&needle){3}else{4}});}
 let total_pages=((filtered.len()+PAGE_SIZE-1)/PAGE_SIZE).max(1);
 let page=PAGE.with(|p|{let mut p=p.borrow_mut();*p=(*p).clamp(1,total_pages);*p});
 if let Ok(Some(el))=doc().query_selector(".result-count"){el.set_inner_html(&format!("<span class='number'>{}</span> សញ្ញា",filtered.len()));}
 if let Some(el)=doc().get_element_by_id("catalog-count"){el.set_text_content(Some(&filtered.len().to_string()));}
 if let Ok(chips)=doc().query_selector_all(".category-chip"){
  for i in 0..chips.length(){if let Some(node)=chips.item(i){let el:web_sys::Element=node.unchecked_into();
   let selected=el.get_attribute("data-category").as_deref()==Some(category.as_str());
   let _=el.class_list().toggle_with_force("selected",selected);
   let _=el.set_attribute("aria-pressed",&selected.to_string());}}
 }
 render_nav();
 let html=if filtered.is_empty(){
  format!("<div class='empty-state'>{}<p>មិនមានសញ្ញាត្រូវនឹងការស្វែងរកនេះទេ។</p><button type='button' data-action='reset'>បង្ហាញទាំងអស់</button></div>",icon("car"))
 }else{
  let mut h=String::new();
  let show_all=category!="all"||saved_only||!needle.is_empty();
  let items:Vec<&Value>=if show_all{filtered.iter().collect()}else{filtered.iter().skip((page-1)*PAGE_SIZE).take(PAGE_SIZE).collect()};
  let mut last_group="";
  for sign in items{
   let grp=g(sign,"/sign_metadata/sub_group");
   if show_all&&grp!=last_group{
    if !last_group.is_empty(){h.push_str("</div>");}
    let cnt=filtered.iter().filter(|x|g(x,"/sign_metadata/sub_group")==grp).count();
    h.push_str(&format!("<div class='section-heading group-heading'><h2>{} <span class='number'>{cnt}</span></h2></div><div class='sign-grid'>",esc(label(grp))));
    last_group=grp;
   }else if h.is_empty(){h.push_str("<div class='sign-grid'>");}

   let code=g(sign,"/sign_metadata/topic_code");let is_saved=SAVED.with(|x|x.borrow().contains(code));
   h.push_str(&format!("<article class=\"sign-card\"><a class=\"sign-card-main\" href=\"/signs/{}/\" aria-label=\"{} {}\"><span class=\"sign-visual\"><img src=\"{}\" alt=\"{}\" loading=\"lazy\" decoding=\"async\" draggable=\"false\" width=\"152\" height=\"152\"></span><span class=\"sign-content\"><span class=\"sign-code\">{}</span><strong>{}</strong></span></a><div class=\"card-bottom\"><span>{}</span><button type=\"button\" class=\"save-button {}\" data-action=\"save\" data-code=\"{}\" aria-pressed=\"{}\" aria-label=\"{}\" title=\"{}\">{}</button></div></article>",
    code.to_lowercase(),esc(g(sign,"/sign_metadata/name_km")),esc(g(sign,"/sign_metadata/name_en")),esc(&image_url(sign)),esc(g(sign,"/sign_metadata/name_km")),esc(code),esc(g(sign,"/sign_metadata/name_km")),esc(label(g(sign,"/sign_metadata/sub_group"))),if is_saved{"is-saved"}else{""},esc(code),is_saved,if is_saved{"ដកចេញ"}else{"រក្សាទុក"},if is_saved{"ដកចេញ"}else{"រក្សាទុក"},icon("bookmark")));
  }
  h.push_str("</div>");
  if !show_all&&total_pages>1{
   h.push_str("<nav class='pagination' aria-label='ទំព័រ'>");
   h.push_str(&page_button(page as i64-1,&icon("left"),"ទំព័រមុន",page==1,false));
   let numbers:Vec<usize>=if total_pages<=7{(1..=total_pages).collect()}else{let mut v=vec![1,page.saturating_sub(1),page,page+1,total_pages];v.retain(|x|*x>=1&&*x<=total_pages);v.sort();v.dedup();v};
   for n in numbers{h.push_str(&page_button(n as i64,&n.to_string(),&n.to_string(),false,n==page));}
   h.push_str(&page_button(page as i64+1,&icon("right"),"ទំព័របន្ទាប់",page==total_pages,false));
   h.push_str(&format!("<div class='pagination-meta number'>{page} / {total_pages}</div></nav>"));
  }h
 };
 if let Some(el)=doc().get_element_by_id("catalog-results"){el.set_inner_html(&html);}
}
fn detail(sign:&Value){
 let code=g(sign,"/sign_metadata/topic_code");
 set_meta(&format!("{} ({code}) | WEI",g(sign,"/sign_metadata/name_km")),g(sign,"/sign_metadata/description_km"),&format!("/signs/{}/",code.to_lowercase()));
 let signs=SIGNS.with(|s|s.borrow().clone());
 let pos=signs.iter().position(|x|g(x,"/sign_metadata/topic_code")==code).unwrap_or(0);
 let prev=if pos>0{Some(&signs[pos-1])}else{None};
 let next=signs.get(pos+1);
 let instructor=g(sign,"/cast/instructor/name");
 let mut children=vec![g(sign,"/cast/child/name").to_string()];
 if let Some(arr)=sign.pointer("/cast/supporting_children").and_then(|x|x.as_array()){for c in arr{children.push(g(c,"/name").into());}}
 let animals:Vec<String>=sign.pointer("/cast/animals").and_then(|x|x.as_array()).map(|a|a.iter().map(|c|g(c,"/name").into()).collect()).unwrap_or_default();
 let lines=sign.pointer("/synchronized_dialogue_script/lines").and_then(|x|x.as_array()).cloned().unwrap_or_default();
 let mut display_sign=sign.clone(); if let Some(m)=display_sign.pointer_mut("/sign_metadata").and_then(|x|x.as_object_mut()){m.remove("media");}
 let raw_json=serde_json::to_string_pretty(&display_sign).unwrap_or_default();
 let prompt=g(sign,"/master_video_prompt");
 let image=image_url(sign);
 let is_saved=SAVED.with(|x|x.borrow().contains(code));
 let mut line_html=String::new();
 for line in &lines{line_html.push_str(&format!("<li><strong class='number'>{}</strong> <span lang='en' class='speaker-name'>{}</span><p lang='en' class='prompt-text'>{}</p><small lang='en'>{}</small></li>",esc(g(line,"/timecode")),esc(g(line,"/speaker")),esc(g(line,"/dialogue")),esc(g(line,"/action"))));}
 let mut production=String::new();
 let add=|prod:&mut String,title:&str,person:&Value|{let name=g(person,"/name");if !name.is_empty(){prod.push_str(&format!("<dt>{}</dt><dd lang='en'><strong>{}</strong> · {}<br><span class='prompt-text'>{}</span></dd>",title,esc(name),esc(g(person,"/role")),esc(g(person,"/prompt"))));}};
 if let Some(x)=sign.pointer("/cast/instructor"){add(&mut production,"អ្នកណែនាំ",x);}
 if let Some(x)=sign.pointer("/cast/child"){add(&mut production,"តួអង្គកុមារសំខាន់",x);}
 if let Some(arr)=sign.pointer("/cast/supporting_children").and_then(|x|x.as_array()){for x in arr{add(&mut production,"តួអង្គកុមារជំនួយ",x);}}
 if let Some(arr)=sign.pointer("/cast/animals").and_then(|x|x.as_array()){for x in arr{add(&mut production,"តួអង្គសត្វ",x);}}
 production.push_str(&format!("<dt>ទីកន្លែង</dt><dd lang='en'><strong>{}</strong><br><span class='prompt-text'>{}</span></dd>",esc(g(sign,"/environment/name")),esc(g(sign,"/environment/description"))));
 let html=format!(r#"<main class="detail-page">
 <header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម">{}</a><a href="/" class="wordmark" lang="en">WEI<span class="brand-dot">.</span><span class="brand-road" aria-hidden="true"></span></a><button type="button" class="save-button detail-save {}" data-action="save" data-code="{}" aria-pressed="{}" aria-label="រក្សាទុក" title="រក្សាទុក">{}</button><button class="action-button" type="button" data-action="copy" data-copy="json" title="ចម្លង JSON">{}<span>ចម្លង <span lang="en">JSON</span></span></button></header>
 <nav class="breadcrumb"><a href="/">ទំព័រដើម</a><span>/</span><span>{}</span><span>/</span><span class="machine-text">{code}</span></nav>
 <div class="detail-layout"><div class="detail-visual"><img src="{}" alt="{}" draggable="false" width="300" height="300"><button class="action-button save-image" type="button" data-action="download" title="ទាញយក PNG">{}</button></div>
 <div class="detail-intro"><p class="eyebrow">{} / <span class="number">{}</span></p><h1>{}</h1><p lang="en" class="detail-en">{}</p><div class="detail-description"><p>{}</p><p lang="en" class="english-description">{}</p></div>
 </div></div>
 <section class="detail-extra"><div class="section-heading"><h2>ទិន្នន័យ</h2></div><div class="resource-grid hide-data"><div class="resource-card"><h3>លេខកូដ</h3><dl><dt>រូបភាព</dt><dd class="code-display">{}</dd><dt>សំឡេងអង់គ្លេស</dt><dd class="code-display">{}</dd><dt>សំឡេងខ្មែរ</dt><dd class="code-display">{}</dd></dl></div>
 <div class="resource-card production-card"><h3>ព័ត៌មានផលិតកម្ម</h3><dl>{production}</dl></div></div>
 <details class="data-disclosure"><summary><span lang="en">Prompt</span><span aria-hidden="true">⌄</span></summary><div class="disclosure-content"><button class="action-button copy-in" type="button" data-action="copy" data-copy="prompt" title="ចម្លង Prompt">COPY</button><pre class="code-block">{}</pre><ol>{line_html}</ol></div></details>
 <details class="data-disclosure"><summary><span lang="en">JSON</span><span aria-hidden="true">⌄</span></summary><button class="action-button copy-in" type="button" data-action="copy" data-copy="json" title="ចម្លង JSON">COPY</button><pre class="raw-json">{}</pre></details></section>
 <nav class="sign-pager">{}{}</nav></main>{}"#,
 icon("left"),if is_saved{"is-saved"}else{""},esc(code),is_saved,icon("bookmark"),icon("braces"),
 esc(label(g(sign,"/sign_metadata/sub_group"))),esc(&image),esc(g(sign,"/sign_metadata/name_km")),icon("download"),
 esc(label(g(sign,"/sign_metadata/sub_group"))),sign.pointer("/index").and_then(|x|x.as_i64()).unwrap_or(0),
 esc(g(sign,"/sign_metadata/name_km")),esc(g(sign,"/sign_metadata/name_en")),esc(g(sign,"/sign_metadata/description_km")),esc(g(sign,"/sign_metadata/description_en")),
 esc(g(sign,"/sign_metadata/media/primary_image_code")),esc(g(sign,"/sign_metadata/media/audio_en_code")),esc(g(sign,"/sign_metadata/media/audio_km_code")),
highlight_prompt(prompt),highlight_json(&raw_json),
 prev.map(|p|format!("<a href='/signs/{}/'>← <span>{}</span></a>",g(p,"/sign_metadata/topic_code").to_lowercase(),esc(g(p,"/sign_metadata/name_km")))).unwrap_or("<span></span>".into()),
 next.map(|p|format!("<a href='/signs/{}/'><span>{}</span> →</a>",g(p,"/sign_metadata/topic_code").to_lowercase(),esc(g(p,"/sign_metadata/name_km")))).unwrap_or("<span></span>".into()),
 nav_markup());
 doc().get_element_by_id("app").unwrap().set_inner_html(&html);
}
fn privacy(){
 set_meta("គោលការណ៍ឯកជនភាព | WEI","ព័ត៌មានអំពីការប្រើប្រាស់ទិន្នន័យនៅលើគេហទំព័រ WEI Road Safety។","/privacy/");
 let html=format!(r#"<main class="document-page"><header class="detail-header"><a href="/" class="icon-button" title="ត្រឡប់ទៅទំព័រដើម">{}</a><a href="/" class="wordmark" lang="en">WEI<span class="brand-dot">.</span><span class="brand-road" aria-hidden="true"></span></a></header><article class="document-card"><h1>គោលការណ៍ឯកជនភាព</h1><p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍។ អ្នកមិនចាំបាច់បង្កើតគណនី ហើយមិនចាំបាច់ចូលប្រើឡើយ។</p><h2>ទិន្នន័យនៅលើឧបករណ៍របស់អ្នក</h2><p>នៅពេលអ្នករក្សាទុកសញ្ញា លេខកូដសញ្ញាត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករកនៅលើឧបករណ៍របស់អ្នកប៉ុណ្ណោះ។ ការកំណត់ការបង្ហាញរបស់អ្នកក៏ត្រូវបានកត់ត្រានៅទីនោះដែរ។ ទិន្នន័យទាំងនេះមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេរបស់យើងទេ។ ប្រសិនបើអ្នកលុបទិន្នន័យកម្មវិធីរុករក សញ្ញាដែលបានរក្សាទុកនឹងត្រូវលុបផងដែរ។</p><h2>Cookie និងការតាមដាន</h2><p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន មិនប្រើឧបករណ៍វិភាគភ្ញៀវ និងមិនលក់ទិន្នន័យផ្ទាល់ខ្លួនទេ។</p><h2>រូបភាពសញ្ញា</h2><p>រូបភាពសញ្ញាត្រូវបានផ្ទុកពី Cloudinary ដើម្បីបង្ហាញនៅលើទំព័រ។ កម្មវិធីរុករករបស់អ្នកនឹងភ្ជាប់ទៅ Cloudinary នៅពេលផ្ទុករូបភាពទាំងនោះ។</p><h2>Credit</h2><p lang="en">Credit: <a href="https://www.kesararamwithdigital.tech/" target="_blank" rel="noopener noreferrer">Kesararam With Digital</a></p><p class="privacy-updated">2027-01-01</p></article></main>{}"#,icon("left"),nav_markup());
 doc().get_element_by_id("app").unwrap().set_inner_html(&html);
}
fn store_saved(){
 let v:Vec<String>=SAVED.with(|s|s.borrow().iter().cloned().collect());
 storage_set("kwd-saved-signs",&serde_json::to_string(&v).unwrap_or_default());
}
fn current_sign()->Option<Value>{
 let path=win().location().pathname().unwrap_or_default();
 let code=path.split('/').nth(2).unwrap_or("").to_string();
 SIGNS.with(|s|s.borrow().iter().find(|x|g(x,"/sign_metadata/topic_code").eq_ignore_ascii_case(&code)).cloned())
}
fn bind_events(){
 let root=doc().get_element_by_id("app").unwrap();
 let cb=Closure::<dyn FnMut(web_sys::Event)>::new(move|event:web_sys::Event|{
  let target:web_sys::Element=event.target().unwrap().unchecked_into();
  if target.matches("hang-bookmark[data-code]").unwrap_or(false){
   let code=target.get_attribute("data-code").unwrap_or_default();
   let detail=js_sys::Reflect::get(&event,&JsValue::from_str("detail")).unwrap_or(JsValue::NULL);
   SAVED.with(|s|{let mut s=s.borrow_mut();if detail.as_bool()==Some(true){s.insert(code);}else{s.remove(&code);}});
   store_saved();
  }
 });
 root.add_event_listener_with_callback("change",cb.as_ref().unchecked_ref()).unwrap();cb.forget();
 let cb=Closure::<dyn FnMut(web_sys::Event)>::new(move|_event:web_sys::Event|{
  if SAVED_ONLY.with(|v|*v.borrow())&&win().location().pathname().unwrap_or_default()=="/"{render_catalog();}
 });
 root.add_event_listener_with_callback("settled",cb.as_ref().unchecked_ref()).unwrap();cb.forget();
 let cb=Closure::<dyn FnMut(web_sys::Event)>::new(move|event:web_sys::Event|{
  let target:web_sys::Element=event.target().unwrap().unchecked_into();
  if target.id()=="sign-search"{
   let input:web_sys::HtmlInputElement=target.unchecked_into();
   QUERY.with(|q|*q.borrow_mut()=input.value());
   PAGE.with(|p|*p.borrow_mut()=1);
   render_catalog();
  }
 });
 root.add_event_listener_with_callback("input",cb.as_ref().unchecked_ref()).unwrap();cb.forget();
 let cb=Closure::<dyn FnMut(web_sys::Event)>::new(move|event:web_sys::Event|{
  let target:web_sys::Element=event.target().unwrap().unchecked_into();
  let button=match target.closest("[data-action]"){Ok(Some(b))=>b,_=>return};
  let action=button.get_attribute("data-action").unwrap_or_default();
  match action.as_str(){
   "save"=>{
    let code=button.get_attribute("data-code").unwrap_or_default();
    let is_saved=SAVED.with(|s|s.borrow().contains(&code));
    if is_saved{
     if let Some(app)=doc().get_element_by_id("app"){let old=app.inner_html();app.set_inner_html(&format!("{old}<div class='confirm-backdrop'><div class='confirm-dialog' role='dialog' aria-modal='true'><h2>ដកសញ្ញានេះចេញពីការរក្សាទុក?</h2><div class='confirm-actions'><button type='button' data-action='unsave-cancel'>បោះបង់</button><button type='button' class='danger' data-action='unsave-confirm' data-code='{code}'>ដកចេញ</button></div></div></div>"));}
     return;
    }
    SAVED.with(|s|{let mut s=s.borrow_mut();if s.contains(&code){s.remove(&code);}else{s.insert(code);}});
    store_saved();
    if win().location().pathname().unwrap_or_default()=="/"{render_catalog();}else if let Some(sign)=current_sign(){detail(&sign);}
   }
   "unsave-cancel"=>{if win().location().pathname().unwrap_or_default()=="/"{home();}else if let Some(sign)=current_sign(){detail(&sign);}}
   "unsave-confirm"=>{
    let code=button.get_attribute("data-code").unwrap_or_default();
    SAVED.with(|s|{s.borrow_mut().remove(&code);});store_saved();
    if win().location().pathname().unwrap_or_default()=="/"{home();}else if let Some(sign)=current_sign(){detail(&sign);}
   }
   "category"=>{CATEGORY.with(|c|*c.borrow_mut()=button.get_attribute("data-category").unwrap_or("all".into()));PAGE.with(|p|*p.borrow_mut()=1);render_catalog();}
   "saved-only"=>{
    if win().location().pathname().unwrap_or_default()!="/"{let _=win().location().set_href("/?saved=1");return;}
    SAVED_ONLY.with(|v|{let mut v=v.borrow_mut();*v=!*v;});
    let saved=SAVED_ONLY.with(|v|*v.borrow());
    let _=win().history().unwrap().replace_state_with_url(&JsValue::NULL,"",Some(if saved{"/?saved=1"}else{"/"}));
    PAGE.with(|p|*p.borrow_mut()=1);render_catalog();
   }
   "nav-menu"=>{
    let target=if SETTINGS_SELECTED.with(|v|*v.borrow()){"settings"}else{"menu"};
    NAV_PANEL.with(|p|{let mut p=p.borrow_mut();*p=if *p==target{String::new()}else{target.into()};});
    render_nav();
   }
   "nav-settings"=>{SETTINGS_SELECTED.with(|v|*v.borrow_mut()=true);NAV_PANEL.with(|p|*p.borrow_mut()="settings".into());render_nav();}
   "nav-back"=>{SETTINGS_SELECTED.with(|v|*v.borrow_mut()=false);NAV_PANEL.with(|p|*p.borrow_mut()="menu".into());render_nav();}
   "toggle-english"=>{SHOW_EN.with(|v|{let mut v=v.borrow_mut();*v=!*v;storage_set("wei-show-english-names",&v.to_string());});apply_settings();render_nav();}
   "toggle-motion"=>{REDUCE.with(|v|{let mut v=v.borrow_mut();*v=!*v;storage_set("wei-reduce-motion",&v.to_string());});apply_settings();render_nav();}
   "page"=>{
    PAGE.with(|p|*p.borrow_mut()=button.get_attribute("data-page").and_then(|x|x.parse().ok()).unwrap_or(1));
    render_catalog();
    if let Some(el)=doc().get_element_by_id("catalog"){el.scroll_into_view();}
   }
   "reset"=>{
    QUERY.with(|q|q.borrow_mut().clear());CATEGORY.with(|c|*c.borrow_mut()="all".into());
    SAVED_ONLY.with(|v|*v.borrow_mut()=false);PAGE.with(|p|*p.borrow_mut()=1);
    if let Some(el)=doc().get_element_by_id("sign-search"){let input:web_sys::HtmlInputElement=el.unchecked_into();input.set_value("");}
    render_catalog();
   }
   "copy"=>{
    if let Some(sign)=current_sign(){
     let value=match button.get_attribute("data-copy").as_deref(){
      Some("json")=>serde_json::to_string_pretty(&sign).unwrap_or_default(),
      Some("prompt")=>g(&sign,"/master_video_prompt").into(),
      _=>g(&sign,"/sign_metadata/description_km").into()
     };
     let _=win().navigator().clipboard().write_text(&value);
     let old=button.inner_html();
     button.set_inner_html(&format!("{}<span>បានចម្លង</span>",icon("check")));
     let btn=button.clone();
     let cb=Closure::once_into_js(move||{btn.set_inner_html(&old);});
     let _=win().set_timeout_with_callback_and_timeout_and_arguments_0(cb.unchecked_ref(),2000);
    }
   }
   "download"=>{
    if let Some(sign)=current_sign(){
     let url=image_url(&sign);
     let png=format!("{}.png",url.rsplit_once('.').map(|(a,_)|a).unwrap_or(&url));
     let code=g(&sign,"/sign_metadata/topic_code").to_string();
     wasm_bindgen_futures::spawn_local(async move{
      if let Ok(resp)=wasm_bindgen_futures::JsFuture::from(win().fetch_with_str(&png)).await{
       let resp:web_sys::Response=resp.unchecked_into();
       if let Ok(blob_promise)=resp.blob(){
        if let Ok(blob)=wasm_bindgen_futures::JsFuture::from(blob_promise).await{
         let blob:web_sys::Blob=blob.unchecked_into();
         if let Ok(url)=web_sys::Url::create_object_url_with_blob(&blob){
          let a:web_sys::HtmlAnchorElement=doc().create_element("a").unwrap().unchecked_into();
          a.set_href(&url);a.set_download(&format!("{code}.png"));
          doc().body().unwrap().append_child(&a).unwrap();a.click();a.remove();
         }
        }
       }
      }
     });
    }
   }
   _=>{}
  }
 });
 root.add_event_listener_with_callback("click",cb.as_ref().unchecked_ref()).unwrap();cb.forget();
}
async fn fetch_json(url:&str)->Result<Value,JsValue>{
 let resp=wasm_bindgen_futures::JsFuture::from(win().fetch_with_str(url)).await?;
 let resp:web_sys::Response=resp.unchecked_into();
 let text=wasm_bindgen_futures::JsFuture::from(resp.text()?).await?;
 let text=text.as_string().unwrap_or_default();
 Ok(serde_json::from_str(&text).unwrap_or(Value::Null))
}
#[wasm_bindgen(start)]
pub fn start(){
 if let Some(stored)=storage_get("kwd-saved-signs"){
  if let Ok(v)=serde_json::from_str::<Vec<String>>(&stored){SAVED.with(|s|*s.borrow_mut()=v.into_iter().collect());}
 }
 SHOW_EN.with(|v|*v.borrow_mut()=storage_get("wei-show-english-names").as_deref()!=Some("false"));
 REDUCE.with(|v|*v.borrow_mut()=storage_get("wei-reduce-motion").as_deref()==Some("true"));
 apply_settings();
 SAVED_ONLY.with(|v|*v.borrow_mut()=win().location().search().unwrap_or_default().contains("saved=1"));
 doc().get_element_by_id("app").unwrap().set_inner_html("<main class='document-page'><p>កំពុងផ្ទុកទិន្នន័យ...</p></main>");
 wasm_bindgen_futures::spawn_local(async{
  match fetch_json("/road-signs.json").await{
   Ok(data)=>{
    if let Value::Array(arr)=data{SIGNS.with(|s|*s.borrow_mut()=arr);}
    if let Ok(v)=fetch_json("/sign-image-versions.json").await{VERSIONS.with(|x|*x.borrow_mut()=v);}
    bind_events();
    let path=win().location().pathname().unwrap_or_default();
    if path=="/"{home();}
    else if path.trim_end_matches('/')=="/privacy"{privacy();}
    else if path.starts_with("/signs/"){
     match current_sign(){Some(sign)=>detail(&sign),None=>doc().get_element_by_id("app").unwrap().set_inner_html("<main class='document-page'><div class='document-card'><h1>រកមិនឃើញសញ្ញា</h1><a href='/'>ទំព័រដើម</a></div></main>")}
    }else{doc().get_element_by_id("app").unwrap().set_inner_html("<main class='document-page'><div class='document-card'><h1>រកមិនឃើញទំព័រ</h1><a href='/'>ទំព័រដើម</a></div></main>");}
   }
   Err(_)=>doc().get_element_by_id("app").unwrap().set_inner_html("<main class='document-page'><p>មិនអាចផ្ទុកទិន្នន័យបានទេ។</p></main>")
  }
 });
}
