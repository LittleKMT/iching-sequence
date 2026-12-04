const names = ['乾','坤','屯','蒙','需','訟','師','比','小畜','履','泰','否','同人','大有','謙','豫','隨','蠱','臨','觀','噬嗑','賁','剝','復','無妄','大畜','頤','大過','坎','離','咸','恆','遯','大壯','晉','明夷','家人','睽','蹇','解','損','益','夬','姤','萃','升','困','井','革','鼎','震','艮','漸','歸妹','豐','旅','巽','兌','渙','節','中孚','小過','既濟','未濟'];
const bitsByKingWen = [63,0,17,34,23,58,2,16,55,59,7,56,61,47,4,8,25,38,3,48,41,37,32,1,57,39,33,30,18,45,28,14,60,15,40,5,53,43,20,10,35,49,31,62,24,6,26,22,29,46,9,36,52,11,13,44,54,27,50,19,51,12,21,42];
const palaces = [{t:7,e:'金',n:'乾'},{t:3,e:'金',n:'兌'},{t:5,e:'火',n:'離'},{t:1,e:'木',n:'震'},{t:6,e:'木',n:'巽'},{t:2,e:'水',n:'坎'},{t:4,e:'土',n:'艮'},{t:0,e:'土',n:'坤'}];
const masks = [0,1,3,7,15,31,23,16];
const worlds = [6,1,2,3,4,5,4,3];
const responses = [3,4,5,6,1,2,1,6];
const generations = ['本宮卦','一世卦','二世卦','三世卦','四世卦','五世卦','遊魂卦','歸魂卦'];
const generationChoices = ['本','1','2','3','4','5','遊魂','歸魂'];
const palaceChoices = ['乾','兌','離','震','巽','坎','艮','坤'];
const trigramNatureNames = {乾:'天',兌:'澤',離:'火',震:'雷',巽:'風',坎:'水',艮:'山',坤:'地'};
const kinChoices = ['父母','兄弟','子孫','妻財','官鬼'];
const najia = {
  7:{i:['甲子','甲寅','甲辰'],o:['壬午','壬申','壬戌']},0:{i:['乙未','乙巳','乙卯'],o:['癸丑','癸亥','癸酉']},
  1:{i:['庚子','庚寅','庚辰'],o:['庚午','庚申','庚戌']},6:{i:['辛丑','辛亥','辛酉'],o:['辛未','辛巳','辛卯']},
  2:{i:['戊寅','戊辰','戊午'],o:['戊申','戊戌','戊子']},5:{i:['己卯','己丑','己亥'],o:['己酉','己未','己巳']},
  4:{i:['丙辰','丙午','丙申'],o:['丙戌','丙子','丙寅']},3:{i:['丁巳','丁卯','丁丑'],o:['丁亥','丁酉','丁未']}
};
const branchElement = {子:'水',亥:'水',寅:'木',卯:'木',巳:'火',午:'火',申:'金',酉:'金',辰:'土',戌:'土',丑:'土',未:'土'};
const generates = {木:'火',火:'土',土:'金',金:'水',水:'木'};
const controls = {木:'土',土:'水',水:'火',火:'金',金:'木'};
function sixKin(palace,line) { if(palace===line)return'兄弟'; if(generates[line]===palace)return'父母'; if(generates[palace]===line)return'子孫'; if(controls[line]===palace)return'官鬼'; return'妻財'; }
const palaceByBits = new Map();
palaces.forEach(p => masks.forEach((mask,i) => palaceByBits.set((p.t|(p.t<<3))^mask,{element:p.e,palace:p.n,generation:generations[i],generationChoice:generationChoices[i],world:worlds[i],response:responses[i]})));
const records = names.map((name,index) => {
  const bits=bitsByKingWen[index], palace=palaceByBits.get(bits), lower=bits&7, upper=(bits>>3)&7;
  const assignments=[...najia[lower].i,...najia[upper].o];
  const lines=assignments.map((stemBranch,i)=>{const element=branchElement[stemBranch.slice(-1)];return{line:i+1,stemBranch,element,kin:sixKin(palace.element,element)};});
  return{index,name,bits,...palace,lines,holding:lines[palace.world-1].kin};
});
if(records.length!==64||palaceByBits.size!==64||names.length!==64)throw new Error('六十四卦資料不完整');
