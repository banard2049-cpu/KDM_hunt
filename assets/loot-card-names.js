// Exact deck key | Chinese card title | older translations / alternate printings.
// Only the first two fields are displayed. The remaining fields are searchable.
(function(root){
  'use strict';
  const rows=`
1,000 Year Old Sunspot|1000年太阳黑子|千年太阳黑子
3,000 Year Old Sunspot|3000年太阳黑子|三千年太阳黑子
???|未知之物
Acid Gland|酸腺
Active Thyroid|活跃的甲状腺|活性甲状腺
Adventure Sword|冒险者之剑|冒险之剑
Afterdeath Brew|死后酿造|死后佳酿
Ancient Blade|古老刀刃|远古之刃
Ancient Lion's Claws|古代狮爪|远古狮爪
Antique Bangle|古董手镯|古老手镯
Arachnid Heart|蜘蛛心脏|蛛形之心
Beast Hunter Helm|猎兽头盔|猎兽者头盔
Beast Steak|野兽肉排
Beetle Horn|甲虫之角|甲虫角
Belching Bagpipe|嗳气风笛|隔声风笛
Big Bite Costume|巨口装束
Bird Beak|鸟喙
Black Gauntlet|黑色护手
Black Ghost Dagger|黑色幽灵匕首|黑幽灵匕首
Black Knight Badge|黑骑士徽章
Black Lens|黑色眼珠|黑色透镜
Black Lichen|黑色苔藓|黑色地衣
Black Skull|黑色颅骨|黑色头骨
Bladder|膀胱
Bleeding Corpse Lily|滴血寄尸百合|泣血尸百合
Blistering Plasma Fruit|酷热血浆果实|起疱血浆果
Blood Diamond Tear|钻石血泪|血钻之泪
Blood Stool|血便|血遗
Bone Charm|骨护符|骨制护符
Bone Witch Mehndi|骨制魔女彩绘|骨巫指甲花纹身
Brain Root|大脑之根|脑根
Brave Dirndl|英勇少女装|勇者连衣裙|英勇的少女服装
Brave's Light|勇的灯光|勇者之光
Brazen Bat|黄铜球棒|黄铜蝙蝠
Broken Lantern|破碎的提灯|破损提灯
Bugfish|小虫鱼|虫鱼
Butcher Cleaver|切肉刀|屠夫砍刀
Butcher's Blood|屠夫之血
Cabled Vein|静脉集束|缆状血管
Calcified Juggernaut Blade|钙化主宰之刃|钙化巨兽之刃
Camping Bag|露营袋
Canopic Jar|脏器罐|罐头罐
Carmine Cochineal|深红胭脂虫|胭脂虫
Celestial Spear|天空之矛|天界长矛
Centipede Claw|蜈蚣爪
Century Fingernails|世纪指甲|百年指甲
Century Shell|世纪之壳|百年甲壳
Chaos Elf Hat|混沌妖精帽|混沌精灵帽
Chitin|壳质|甲壳质
Clasping Shield|紧握之盾
Cocoon Membrane|茧膜
Coffin Bone|蹄骨|棺骨
Cold Living Flesh|冰冷的活肉|冰冷活肉
Compound Eye|复眼
Crab Spider|螃蟹蛛|蟹蛛
Crimson Bone|猩红骨
Crimson Fin|猩红鳍
Crimson Vial|深红色小瓶|猩红小瓶
Crystal Ember|水晶余烬
Crystal Sword Mold|水晶剑铸模|水晶剑模
Curious Hand|稀奇的手|奇异之手
Cycloid Scales|圆鳞
Cyclops Fly|独眼苍蝇|独眼蝇
Dark Tower's Ledger|黑塔账簿|黑暗之塔账簿
Dark Water|黑水
Dark Water Vial|黑水小瓶
Death Crown|死亡冠冕|死亡王冠
Death Mehndi|死亡彩绘|死亡指甲花纹身
Deathmetal|死亡金属
Deathpact|死亡契约
Delicate Hand|精致的手|纤细的手
Dense Bone|坚硬骨头|致密骨
Dragon Iron|龙铁
Dragon Vestments|龙纹法衣|龙之法衣
Drifting Dream Fruit|漂流梦境果实|漂流梦果
Durendal|杜兰德尔|杜兰达尔|圣剑杜兰达尔
Elder Cat Teeth|老猫牙|古老猫牙
Elytra|鞘翅|翅鞘
Everburn|永燃
Excalibur|誓约胜利之剑
Exoskeleton|外骨骼
Eye Patch|眼罩
Eye of Cat|猫的眼睛|猫眼
Eye of Immortal|不朽之眼|不朽者之眼
Eyeballs|眼球
Fellbrandt|费尔布兰特
Fertility Tentacle|生育触手|繁育触手
Flat Vein|扁平血管
Flower Costume|花之戏装|鲜花装束
Flower Knight Badge|花骑士徽章
Flower Knight Helm|花骑士头盔
Fluted Bone|笛骨|凹槽骨
Fluted Severed Head|笛形断头|沟纹断首
Forgot's Light|忘的灯光|遗忘者之光
Forsaker Mask|背弃者面具|遗弃者面具
Forsaker Mask (CE)|离弃者面具（CE）|遗弃者面具（CE）
Fresh Acanthus|新鲜的草药|新鲜莨苕
Fresh Kill|新鲜的猎获|新鲜猎物
Gasesous Belly|充气腹|充气腹囊
Ghost Pepper|幽灵椒
Gloom Bracelets|阴暗手镯|幽暗手镯
Gloom Cream|阴暗乳膏|幽暗软膏
Gloom Hammer|阴暗之锤|幽暗战锤
Gloom Katana|阴暗武士刀|幽暗太刀
Gloom Mehndi|阴暗彩绘|幽暗指甲花纹身
Gloom Sheath|阴暗刀鞘|幽暗刀鞘
Gloom-Coated Arrow|阴暗外皮之箭|幽暗涂层箭
Glyph of Solitude|孤独之字|孤独符文
God's String|神之筋|神之弦
Gold Cat Costume|金猫装束
Gibbering Haremite|喋喋不休的野兔
Golden Plate|金色板甲|金色甲片
Golden Whiskers|金色胡须
Gore Silk|戈尔丝绸|血污丝
Gorm Brain|格姆大脑|格姆脑
Gormite|格姆精华|格姆石
Great Cat Bones|巨大猫骨|巨猫骨
Grinning Visage|笑脸|咧嘴笑脸
Groomed Nails|精修的指甲|修整指甲
Hagfish|盲鳗
Hand|手
Handed Skull|有手颅骨|长手头骨
Hardened Ribs|硬化的肋骨|硬化肋骨
Hazmat Shield|危险之盾|防化盾
Heavy Chain|沉重镣铐|沉重锁链
Hidden Crimson Jewel|隐秘的红宝石|隐秘猩红宝石
Hideous Disguise|可怕的伪装|骇人伪装
Hissing Cockroach|嘶嘶蟑螂|嘶鸣蟑螂
Hollow Crown|中空王冠|空心王冠
Hollow Stone|空石|空心石
Hollow Wing Bones|空心翼骨|中空翼骨
Hollow's Light|空的灯光|空洞者之光
Hooked Claw|勾爪|钩爪
Hope Stealer|希望窃贼
Horn Fragment|角的碎片|角碎片
Hostox the Gloaming|黄昏寄主|暮色霍斯托克斯
Huge Sunteeth|大太阳牙齿|巨型日牙
Hunter's Heart|猎人者之心|猎人之心
Husk|外皮|躯壳
Husk of Destiny|命运外衣|命运之壳
Immortal Tongue|不朽之舌
Inner Shadow Skin|内阴影皮肤|内层暗影皮
Iron|铁
Irregular Optic Nerve|异形视神经|不规则视神经
Jagged Marrow Fruit|锯齿骨髓果|有刺精品果实
Jiggling Lard|抖动的油脂|颤动脂肪
Jowls|下颌鱼|颊肉
Joy of Gaming|游戏的欢乐|游戏之乐
Killenium Cleaver|千宰切肉刀|千宰砍刀
King's Claws|王之爪
King's Cloth|王之布料|王之布
King's Collar|王之颈圈
King's Tongue|王之舌
Lagomorph Kanobo|兔鬼金棒|兔形金棒
Lantern Bloom|提灯之花|提灯花
Lantern Brassiere|提灯胸衣
Lantern Bud|提灯花蕾
Lantern Festival Horn|提灯节角杯|提灯节号角
Lantern Festival Mask|提灯节面具
Lantern Festival Midi|提灯节下装|提灯节半身裙
Lantern Festival Top|提灯节上装|提灯节上衣
Lantern Halberd|提灯长戟
Lantern Mantle|提灯披风
Lantern Mehndi|提灯彩绘|提灯指甲花纹身
Lantern Tube|提灯管
Large Appendage|大附肢|大型附肢
Large Flat Tooth|大板牙|大型扁齿
Leather|皮革
Leather Bodysuit|皮革连体衣
Legendary Horns|传奇之角
Life String|生命之线|生命之弦
Lion Claw|狮子的爪|狮爪
Lion God Statue|狮之神雕像
Lion Knight Badge|狮骑士徽章
Lion Knight's Left Claw|狮骑士左爪
Lion Knight's Right Claw|狮骑士右爪
Lion Tail|狮子尾巴|狮尾
Lion Testes|狮子睾丸|狮睾丸
Lonely Ant|孤独的蚂蚁|孤独蚁
Lonely Fruit|孤独果实|孤独之果
Lordsruin|除贵者|领主之殇
Love Juice|催情果汁|爱之汁
Lovelorn Rock|情比金坚石|失恋之石|单相思石
Lucky Dice|幸运骰子
Lump of Atnas|甥啖肉块|甥啖老人肉块
Lustrous Tooth|光辉之牙|光泽牙齿
Magnum Knives|巨型双刀
Majestic Arm|雄伟手臂|威严之臂
Mammoth Hand|庞大的手|猛犸之手
Manhunter's Hat|猎人者之帽
Master Key|万能钥匙
Meaty Rib|带肉肋骨
Mechanical Heart|机械之心
Milky Eye|乳白色的眼睛|乳白眼球
Monster Bone|怪物骨头|怪物骨
Monster Hide|怪物皮毛|怪物皮
Monster Organ|怪物器官
Muculent Droppings|粘质的鸟粪|黏液粪便|黏质的鸟粪
Muramasa|村正
Muramasa (CE)|村正（CE）
Muscly Gums|强健的牙龈|肌肉牙龈
Necromancer's Eye|死灵法师之眼
Needle Sword|缝衣针剑|针剑
Newborn|新生儿
Nightmare Tick|噩梦扁虱|梦魇蜱虫
Old Blue Box|旧蓝盒
Ornate Bone Blade|华美骨刃|华丽骨刃
Ornate Rapier|华美细剑|华丽刺剑
Ossesous Bloom|多骨之花|骨质花
Pale Fingers|褪色手指|苍白手指
Pale Flesh|褪色肉块|苍白血肉
Pallium|大脑皮层|披肩
Pelt|毛皮
Perfect Bone|完美骨头|完美骨
Perfect Crucible|完美模具|完美坩埚
Perfect Hide|完美皮毛|完美皮
Perfect Organ|完美器官
Phoenix Crest|凤凰冠
Phoenix Eye|凤凰之眼|凤凰眼
Phoenix Finger|凤凰手指
Phoenix Whisker|凤凰晶须|凤凰须
Piercing Claws|穿刺利爪
Pink Flesh|粉色肉块|粉红血肉
Pituitary Gland|脑下垂体|脑垂体
Plated Shield|镀金盾牌|覆甲盾
Porous Flesh Fruit|多孔肉质果实|多孔血肉果
Portable Waterphone|便携水琴
Preserved Caustic Dung|完好苛性粪便|保存的腐蚀粪便
Prismatic Gills|棱形鳃|棱彩鳃
Pseudopenis|伪阴茎
Pure Bulb|纯粹灯泡|纯净球茎
Pustules|脓疱
Pylorix|幽门|派洛里克斯
Radiant Heart|辐射之心|光辉之心
Radioactive Dung|放射性粪便
Rage Pawn|盛怒的卒|狂怒之卒
Rainbow Droppings|彩虹色的鸟粪|彩虹粪便
Raptor-Worm Collar|猛禽蠕虫颈环|猛禽蠕虫颈圈
Rawhide Corset|生皮束腰
Red Vial|红色小瓶
Red's Light|茜的灯光|红衣者之光
Regal Edge|皇家利刃|王者之刃
Regal Faulds|皇家裙甲|王者裙甲
Regal Faulds (CE)|皇家裙甲（CE）|王者裙甲（CE）
Regal Gauntlet|皇家手甲|王者护手
Regal Gauntlet (CE)|皇家手甲（CE）|王者护手（CE）
Regal Greaves|皇家胫甲|王者护胫
Regal Greaves (CE)|皇家胫甲（CE）|王者护胫（CE）
Regal Helm|皇家头盔|王者头盔
Regal Helm (CE)|皇家头盔（CE）|王者头盔（CE）
Regal Plackart|皇家胸甲|王者胸甲
Regal Plackart (CE)|皇家胸甲（CE）|王者胸甲（CE）
Regal Signet Ring|帝王印戒|王者印戒
Regenerating Blade|再生之刃
Replica Flower Sword|仿制花剑
Revebrating Lantern|回响提灯
Robes of Dedheim|戴德海姆长袍|德德海姆长袍
Royal Decorations|皇家饰品
Royal Scalpel|皇家解剖刀|皇家手术刀
Salt|盐
Sarcophagus|石棺
Satchel|黄昏背包|挎包
Scarab Shell|圣甲虫壳
Scarab Wing|圣甲虫翅膀|圣甲虫翅
Scell|结晶|斯凯尔
Scoopy Club|长柄勺|勺形棍棒
Screaming Brain|尖叫之脑|尖叫脑
Screaming Oni Mask|尖啸恶鬼面具|尖叫鬼面
Screaming Tanto|尖啸短刀|尖叫短刀
Second Heart|第二颗心|第二颗心脏
Serrated Fangs|锯齿状尖牙|锯齿獠牙
Shadow Ink Gland|影子墨水腺|暗影墨腺
Shadow Tentacles|影子触手|暗影触手
Shank Bone|小腿骨|胫骨
Shark Tongue|鲨鱼舌头|鲨鱼舌
Shawl of Determination|坚定披肩|决心披肩
Shimmering Halo|闪烁的光环|微光光环
Shimmering Mane|闪闪发光的鬃毛|微光鬃毛
Shining Liver|闪亮的肝脏|闪亮肝脏
Shrieking Bow|尖啸弓
Sighting Bloom|叹息之花|瞭望花|Sighing Bloom
Silken Nervous System|丝质神经系统|丝状神经系统
Silver Urn|银壶|银瓮
Sinew|筋|筋腱
Singing Tongue|歌唱之舌
Skull|颅骨|头骨
Sleeping Virus Flower|睡眠病毒之花|沉睡病毒花
Slender Ovule|神秘胚珠|细长胚珠
Small Appendages|小附肢|小型附肢
Small Feathers|绒毛|小羽毛
Small Hand Parasites|小手上的寄生虫|小手寄生虫
Small Sunteeth|小太阳牙齿|小型日牙
Spinnerets|吐丝器
Spiral Horn|螺旋号角|螺旋角
Spiral Pauldron|螺旋肩甲
Splitting Salamander|分裂蝾螈
Sprinter Helm|冲刺者头盔|疾跑者头盔
Stampede Glaive|奔兽宽刃刀|奔踏长刀
Steel Shield|钢盾
Steel Sword|钢剑
Stink Lung|臭肺|恶臭肺
Stomach|胃
Stomach Lining|胃黏膜|胃内膜|胃粘膜
Stone Infant|石婴
Stout Heart|坚固的心|强健心脏
Stout Hide|结实的皮毛|厚实皮革
Stout Kidney|结实的肾脏|强健肾脏
Stout Vertebrae|结实的椎骨|粗壮脊椎
Sunshark Blubber|太阳鲨脂|日鲨脂肪
Sunshark Bone|太阳鲨骨|日鲨骨
Sunshark Fin|日鲨鳍|太阳鲨皮
Sunstones|太阳石
Sword Beetle|剑型甲虫|剑甲虫
Sword of Silence|沉默之剑
Tail Fat|尾部脂肪|尾脂
Tail Feathers|尾羽
Teeth Bikini|鲨齿比基尼|牙齿比基尼
Teltric Eye Tac|远视之眼|泰尔特里克眼钉
Tempered Axe|淬火斧
Tempered Dagger|回火匕首|淬火匕首
Tempered Spear|淬火长枪|淬火长矛
The Weaver|纺织者|编织者
Thick Web Silk|厚蜘蛛丝绸|粗蛛丝
Thunder Maul (CE)|雷锤（CE）|雷霆重锤（CE）
Thundermaul|雷锤|雷霆重锤|雷霆巨锤
Tiny Ear|极小的耳|小耳朵
Tool Belt|工具腰带
Trash Crown|废品之冠|垃圾王冠
Triptych|三联浮雕|三联画
Twilight Sword|暮光之剑|暮光剑
Unclean Endroot|不洁之根|不洁终根
Underplate Fungus|底座真菌|甲下真菌
Undying Heart|永恒之心|不死之心
Unlaid Eggs|未下的蛋|未产之卵
Vault Key Earrings|金库钥匙耳环|宝库钥匙耳环
Veined Glass|脉纹玻璃
Veined Wing|有纹理的翅膀|脉络之翼
Venom Sac|毒液囊|毒囊
Vespertine Arrow|黄昏箭矢|暮色箭
Vespertine Bow|黄昏弓|暮色弓
Vespertine Cello|黄昏提琴|暮色大提琴
Vespertine Foil|黄昏刺剑|暮色花剑
Visionary's Circlet|幻想之环|先知头环
Visionary's Shield|幻想之盾|先知之盾
Visionary's Sword|幻想之剑|先知之剑
Vivid Bian Pao|鲜艳鞭炮
Vixen Tail|狐狸尾巴|雌狐尾
Vocal Chords|声韧带|声带
Void Fabric|虚空织物
Warbling Bloom|啼啭之花
Web Silk|蜘蛛丝绸|蛛丝
Whistle Tooth|哨齿|哨牙
White Charcoal|白色兽炭|白炭
White Fur|白色软毛|白色毛皮
Wishbone|叉骨
Wrath|愤怒
King's Coin|王之硬币|王之币
`.trim().split('\n').map(line=>line.split('|'));
  const names=Object.freeze(Object.fromEntries(rows));
  const aliases=new Map(rows.map(([name,,...other])=>[name,other.join(' ')]));
  function chinese(name,deck){
    // The standalone and core rare gear sheets use different printed titles.
    if(deck==='rare-gear-archive--rare-gear'){
      if(name==='Durendal')return '圣剑杜兰达尔';
      if(name==='Brave Dirndl')return '英勇的少女服装';
    }
    // The two halves of Iron Hand are separate tiles. Iron is also a resource.
    if(deck==='black-knight-archive--black-knight-rare-gear'){
      if(name==='Iron')return '铁手（左）';
      if(name==='Hand')return '铁手（右）';
    }
    return Object.hasOwn(names,name)?names[name]:'';
  }
  function label(name,deck){
    const title=chinese(name,deck);
    return title?title+' · '+name:name;
  }
  function matches(name,query,deck){
    const term=query.trim().toLowerCase();
    return label(name,deck).toLowerCase().includes(term)||chinese(name).includes(term)||(aliases.get(name)||'').toLowerCase().includes(term);
  }
  const api={names,chinese,label,matches};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.LootCardNames=api;
})(typeof window==='object'?window:this);
