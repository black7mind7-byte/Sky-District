// Editable bilingual cast and timed caption cards. Durations include the reaction after each line.
export const speaker={
 koi:['Golden koi','السمكة الذهبية'],
 pilot:['Player','اللاعب'],
 lyra:['Lyra','ليرا']
};
export const sceneA=[
 ['koi',5.15,"You saved my life… I thought I'd be trapped here forever.",'لقد أنقذت حياتي… ظننت أنني سأبقى أسيرة هنا إلى الأبد.','لقد أنقذتِ حياتي… ظننت أنني سأبقى أسيرة هنا إلى الأبد.'],
 ['pilot',4.2,"Who are you? I've never seen a fish like you!",'من أنتِ؟ لم أرَ سمكة مثلك من قبل!'],
 ['koi',4.1,'I come from farther away than you can imagine.','جئت من مكان أبعد مما تستطيع تخيله.','جئت من مكان أبعد مما تستطيعين تخيّله.'],
 ['pilot',2.92,'Beyond this city?','أبعد من هذه المدينة؟'],
 ['koi',5.82,"This city is a tiny speck in a world whose edges you've never seen.",'هذه المدينة مجرد نقطة صغيرة في عالم لا تعرف حدوده.','هذه المدينة مجرد نقطة صغيرة في عالم لا تعرفين حدوده.'],
 ['koi',5.91,"Let me return the favor… I'll take you on a journey you'll never forget.",'دعني أرد لك الجميل… سأصطحبك في رحلة لن تنساها.','دعيني أردّ لكِ الجميل… سأصطحبكِ في رحلة لن تنسيها.'],
 ['pilot',2.64,'Where are we going?','إلى أين؟'],
 ['koi',4.13,"Climb on my back… You'll see.",'اركب على ظهري… وسترى بنفسك.','اركبي على ظهري… وسترين بنفسك.']
];
export function cards(script,start=0){
 let index=0;
 return script.map(([who,duration,en,ar,lyra])=>{
  const card={index:index++,who,start,end:start+duration,duration,lyra,text:[en,ar]};
  start+=duration;return card
 })
}
export const sceneB=[
 ['pilot',3.61,"I can't believe it… Is that Earth?",'لا أصدق… هل هذه هي الأرض؟'],
 ['koi',3.97,'Yes… And this is only the beginning.','نعم… وهذا مجرد بداية ما ينتظرك.'],
 ['pilot',4.83,'But how will I fly out here without your help?','ولكن كيف سأستطيع الطيران هنا دون مساعدتك؟'],
 ['koi',3.34,"I'll give you some of my energy.",'سأمنحك جزءًا من طاقتي.'],
 ['koi',5.5,"You'll be able to fly among the stars and cross between worlds.",'ستستطيع السفر بين النجوم وعبور العوالم.','ستستطيعين السفر بين النجوم وعبور العوالم.'],
 ['koi',4.76,"When you're ready to go home, look for the return gate…",'عندما ترغب في العودة، ابحث عن بوابة العودة…','عندما ترغبين في العودة، ابحثي عن بوابة العودة…'],
 ['koi',3.26,"Perhaps we'll meet again.",'وربما نلتقي مرة أخرى.']
];
export const unlocked=['GOLDEN COSMIC ENERGY UNLOCKED','تم فتح قدرة الطيران الكوني'];
