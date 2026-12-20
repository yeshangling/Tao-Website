// Hand-cut crests on a 24-unit grid. Flat facets remain sharp at HUD scale.
// No external sprite, paint server, SVG IDs, fonts or event handlers.
globalThis.Crest=(()=>{
  'use strict'
  const metal='currentColor', gold='#edb459', pearl='#ffefbd', ivory='#fff8dd'
  const ink='#151f34', steel='#88b1dc', ice='#a8edff', lake='#4b79c7', ruby='#f76655'
  const fill=(d,c=metal,a=1)=>'<path fill="'+c+'"'+(a===1?'':' opacity="'+a+'"')+' d="'+d+'"/>'
  const line=(d,w=2,c=metal)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
  const disk=(x,y,r,c=metal)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const reflect=body=>'<g transform="translate(24 0) scale(-1 1)">'+body+'</g>'
  const jewel=(x,y,r,c)=>fill('M'+x+' '+(y-r)+'l'+r+' '+r+'-'+r+' '+r+'-'+r+'-'+r+'Z',c)
  const glint=(x,y,r,c=pearl)=>'<g transform="translate('+x+' '+y+') scale('+r/4+')">'+
    fill('M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z',c)+'</g>'
  const mouth=fill('M1 9H6L13 3V21L6 15H1Z')+
    fill('M6 9L13 3L9 12H1V9Z',pearl,.8)+fill('M6 15L13 21V16L9 12Z',ink,.38)
  const shaft=fill('M2 12L6 9.5L8 11H15L12 5L22.5 12L12 19L15 13H8L6 14.5Z')+
    fill('M12 5L22.5 12H15.5Z',pearl,.87)+fill('M22.5 12L12 19L17 12Z',gold,.74)
  const leaf=fill('M3 17L5.5 9L13 3L22 2L21 10L17.5 13H14L15.5 15L11 18Z')+
    fill('M4 16L6 9L14 3L21 3L11 11Z',ice,.85)+
    fill('M5 17L21.5 3L19 9L16 11H12L13 13L10 16Z',lake,.72)+
    line('M2 22L15.5 8.5',2.15)+line('M6 17L14 10',1,ivory)
  const icons={
    bag:line('M8 7V5Q8 2 12 2Q16 2 16 5V7',2.5)+
      fill('M4 5H20L22 9V19.5L19.5 22H4.5L2 19.5V9Z')+
      fill('M4 11L12 14L20 11V18L18 20H6L4 18Z',ink,.7)+
      fill('M4 7H20L19 10L12 13L5 10Z',gold)+fill('M4 6H20L19 8H5Z',pearl)+
      fill('M5 12H7.5V18H5ZM16.5 12H19V18H16.5Z')+
      jewel(12,13,4,pearl)+jewel(12,13,2.55,ruby),
    stars:fill('M12 1L15.5 8.5L23 12L15.5 15.5L12 23L8.5 15.5L1 12L8.5 8.5Z')+
      fill('M12 1V12L1 12L8.5 8.5ZM23 12L12 12V23L15.5 15.5Z',ice,.87)+
      fill('M12 4L14 10L20 12L14 14L12 20L10 14L4 12L10 10Z',lake,.7)+
      jewel(12,12,4.1,ivory)+glint(4,4,3)+glint(20,20,2.9),
    book:fill('M1 5L8 4L12 6L16 4L23 5V20H16L12 22L8 20H1Z')+
      fill('M3 4Q7 2 11 5V18Q7 16 3 17ZM21 4Q17 2 13 5V18Q17 16 21 17Z',pearl)+
      fill('M12 6L10 5V18L12 20L14 18V5Z',ink,.45)+
      line('M5 8L8 9M5 12L8 13M16 12L19 11M16 15L19 14',1.4,'#87502e')+
      fill('M15 3H19V10L17 8L15 10Z',ruby),
    atlas:fill('M1.5 5L8 2L16 5L22.5 2V19L16 22L8 19L1.5 22Z')+
      fill('M3 6L8 3.5V17L3 19Z',pearl,.86)+fill('M8 3L16 6V21L8 18Z',lake,.7)+
      fill('M16 6L21 4V17L16 20Z',ice,.8)+
      line('M5 15L10 9L14 14L19 9',1.8,ink)+disk(18.8,8.2,3,ivory)+disk(18.8,8.2,2.05,ruby),
    floors:leaf+fill('M12 3L17 3L8 10Z',ivory)+glint(19,18,4.2,gold)+glint(13,20,2.2),
    trial:line('M4 8A9 9 0 1 1 3.5 15',2.55)+fill('M1 2L9 8L1 10Z')+
      fill('M7.5 6H16.5V8L13.5 12L16.5 16V18H7.5V16L10.5 12L7.5 8Z',ice)+
      fill('M9 7.5H15L12 11.3ZM9 17L12 13.5L15 17Z',lake)+
      line('M7.5 6H16.5M7.5 18H16.5',1.6,pearl),
    camp:fill('M12 18Q3 17 4 10L6.5 7L8 10Q12 7 10 1Q16 3 17 10L19 7Q23 15 12 18Z',ruby)+
      fill('M13 2Q20 11 15 15L11 18Q6 16 6 12L9 13Q14 8 13 2Z',gold)+
      fill('M12 9Q18 16 12 18Q8 16 10 13Z',ivory)+
      line('M3 17L21 22M3 22L21 17',2.5)+line('M3 21L10 19',1.3,pearl),
    sword:fill('M5 15L17 2L23 1L22 7L9 19Z')+
      fill('M7 15L18 3L22 2L9 16Z',ivory)+fill('M22 2L21 6L10 17L9 15Z',steel)+
      line('M3 21L9 15',3)+line('M4 12L12 20',3,gold)+
      jewel(8,16,3,pearl)+jewel(8,16,1.85,ruby)+jewel(3,21,2.5,pearl),
    shield:fill('M12 1L22 5L21 13Q19 20 12 23Q5 20 3 13L2 5Z')+
      fill('M12 3L20 6L19 13Q17 18 12 20Q7 18 5 13L4 6Z',lake)+
      fill('M12 3L4 6L5 13L12 20Z',ice,.7)+
      fill('M12 1L13.2 8L19 10L13.6 11.6L12 21L10.4 11.6L5 10L10.8 8Z',pearl)+
      jewel(12,10,2.1,metal),
    heart:fill('M12 22L3 13C-3 5 6 0 12 6C18 0 27 5 21 13Z')+
      fill('M3 11L6 5L12 8L18 5L21 11L12 20Z','#eb4c51')+
      fill('M3 11L6 5L12 8L8 11Z','#ffbab0')+
      fill('M8 11L12 8L16 11L12 20Z',ruby)+fill('M16 11H21L12 20Z','#ae2841')+
      line('M5 9L7 7',1.9,ivory),
    bolt:fill('M13 1H21L14 10H21L5 23L9 14H3Z')+
      fill('M14 2H19L7 12Z',ivory)+fill('M8 19L11 12L18 11Z',gold),
    story:fill('M1 5H23V20H1Z')+fill('M3 7H21V18H3Z',pearl)+
      fill('M2 7L9 13L2 18ZM22 7L15 13L22 18Z',gold)+
      line('M2 6L12 14L22 6',1.8,'#764330')+disk(12,14,3.8,'#b13840')+jewel(12,13.6,2.3,'#ffb373'),
    arrow:shaft,back:reflect(shaft),
    feather:leaf,
    target:line('M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12',2.15)+
      line('M1 12H6M18 12H23M12 1V6M12 18V23',2.3,pearl)+jewel(12,12,4.3,ruby)+jewel(12,12,2.1,ivory),
    ring:fill('M12 1L22 12L12 23L2 12Z')+fill('M12 3L20 12L12 21L4 12Z',ink)+
      fill('M12 5L18 12L12 19L6 12Z',lake)+fill('M12 5V12H6ZM18 12H12V19Z',ice)+jewel(12,12,3,ivory),
    settings:fill('M10 1H14L15 4L17 5L20 4L22 8L20 10V14L22 16L20 20L17 19L15 20L14 23H10L9 20L7 19L4 20L2 16L4 14V10L2 8L4 4L7 5L9 4Z')+
      disk(12,12,6.5,ink)+disk(12,12,4.5,steel)+jewel(12,12,3.9,ice)+jewel(12,12,1.9,lake),
    sound:mouth+line('M16 8Q20 12 16 16',2.45,ice)+line('M19 4Q26 12 19 20',2.1),
    mute:mouth+line('M16 9L22 15M22 9L16 15',2.6,ruby),
    full:fill('M2 2H10L7.5 4.6L11 8L8 11L4.6 7.5L2 10ZM22 22H14L16.5 19.4L13 16L16 13L19.4 16.5L22 14Z')+
      line('M15 3H21V9M9 21H3V15',2.2,gold),
    help:fill('M12 1L20 4L23 12L20 20L12 23L4 20L1 12L4 4Z')+
      disk(12,12,8.5,ink)+line('M8.7 9C9 4.5 16.7 5 15.4 9.6Q15.1 10.6 13 12L12 14',2.55,pearl)+jewel(12,17.7,2,ruby),
    home:fill('M5 11H19V22H5Z')+fill('M3 13H21L12 2Z',gold)+
      fill('M1 11L12 1L23 11L21 13L12 5L3 13Z')+
      fill('M9.5 22V16Q12 12 14.5 16V22Z',ink)+glint(12,10,3.1,ivory),
    save:fill('M3 2H17L22 7V22H2V3Z')+fill('M6 3H15V9H6ZM6 14H18V22H6Z',ink)+
      fill('M8 3H12V7H8Z',steel)+jewel(12,17,4,ice)+jewel(12,17,2.4,lake),
    undo:fill('M1 10L10 2V7Q24 7 22 18L20 22Q19 12 10 13V18Z')+
      fill('M1 10L10 2V7L7 10Z',pearl)+fill('M18 11Q22 15 20 22Q19 13 10 13Z',gold),
    check:fill('M1 12L5 10L10 15L21 3L23 5L10 21Z')+
      fill('M1 12L5 10L10 15V18Z',ivory)+fill('M10 18L23 5L10 21Z',gold),
    close:fill('M3 2L8 4L12 9L16 4L21 2L20 7L15 12L20 17L21 22L16 20L12 15L8 20L3 22L4 17L9 12L4 7Z')+
      fill('M3 2L12 12L4 7ZM21 2L12 12L16 4Z',pearl)+jewel(12,12,2.5,ruby),
    x:fill('M12 1L23 21H1Z')+fill('M12 5L20 19H4Z','#a53c37')+line('M12 10V13',2.4,ivory)+disk(12,16.4,1.2,ivory),
    play:fill('M5 2L22 12L5 22Z')+fill('M7 5L19 12H10Z',pearl,.94)+fill('M7 19V5L10 12Z',gold,.85),
    continue:fill('M3 2L15 12L3 22Z')+fill('M5 6L12 12H5Z',pearl)+
      line('M14 4L22 12L14 20',2.9,gold),
    skip:fill('M1 4L10 11V4L20 12L10 20V13L1 20Z')+
      fill('M1 4L10 12H1ZM10 4L20 12H10Z',pearl,.85)+line('M22 4V20',2.6),
    pause:fill('M4 4L7 2L10 4V20L7 22L4 20ZM14 4L17 2L20 4V20L17 22L14 20Z')+
      fill('M4 4L7 2V21L4 20ZM14 4L17 2V21L14 20Z',pearl,.8),
    auto:line('M3 11A9 9 0 0 1 19 6M21 13A9 9 0 0 1 5 18',2.3)+
      fill('M21 1L22 9L14 8ZM3 23L2 15L10 16Z')+fill('M9 7L17 12L9 17Z',ice),
    music:fill('M7 5L21 1V17H18V7L10 9V19H7Z')+disk(6.2,18.7,4)+disk(17,16.2,4)+
      fill('M8 6L20 2.5V4L8 7.5Z',pearl)+glint(5.5,18,2.9,ice)+glint(16.5,15,2.9,ice),
    gallery:fill('M1 6L18 3L21 19L4 22Z',gold)+fill('M5 3H23V20H5Z')+
      fill('M7 5H21V18H7Z',lake)+disk(17.5,8.5,2.3,ivory)+
      fill('M7 16L11 10L16 15L19 12L21 15V18H7Z',ice),
    sun:fill('M12 .5L15 5L20.5 3.5L19 9L23.5 12L19 15L20.5 20.5L15 19L12 23.5L9 19L3.5 20.5L5 15L.5 12L5 9L3.5 3.5L9 5Z')+
      disk(12,12,6.9,'#a04c36')+disk(12,12,5.6,gold)+disk(12,12,3.65,ivory)
  }
  function icon(name,cls=''){
    const art=Object.hasOwn(icons,name)?icons[name]:icons.ring
    const extra=String(cls).replace(/[^\w -]/g,'')
    return '<svg class="ic '+extra+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor" stroke="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>'
  }
  return Object.freeze({icon})
})()

