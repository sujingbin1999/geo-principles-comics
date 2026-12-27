/* ============================================================
   地理原理溯源 · 人物档案（PEOPLE）
   —— 发现时间线上每个节点「谁提出的」：姓名、生卒、肖像、印章字、专属声线
   肖像均为复古铜版画风格的艺术再现，非历史照片；无肖像者以「印章头像」呈现。
   ============================================================ */
(function () {
  "use strict";

  /* v/r/p = Edge 神经语音的音色 / 语速 / 音调，确保「听声辨人」 */
  const P = {
    /* ---------- 主要人物（有肖像，每话 2 位：主角 + 搭档） ---------- */
    foucault:   { name: "傅科",         en: "Léon Foucault",              years: "1819—1868", img: "assets/portraits/coriolis.webp",     seal: "傅", tag: "傅科摆",       voice: { v: "zh-CN-YunxiNeural",   r: "+0%",  p: "+0Hz" } },
    erato:      { name: "埃拉托色尼",   en: "Eratosthenes",              years: "前 276—前 194", img: "assets/portraits/seasons.webp",   seal: "埃", tag: "日影测地球",   voice: { v: "zh-CN-YunyangNeural", r: "-18%", p: "-35Hz" } },
    fourier:    { name: "傅里叶",       en: "Joseph Fourier",            years: "1768—1830", img: "assets/portraits/greenhouse.webp",  seal: "傅", tag: "玻璃罩",       voice: { v: "zh-CN-YunyangNeural", r: "-4%",  p: "+2Hz" } },
    hadley:     { name: "哈德莱",       en: "George Hadley",             years: "1685—1768", img: "assets/portraits/circulation.webp", seal: "哈", tag: "信风",         voice: { v: "zh-CN-YunyangNeural", r: "-3%",  p: "-6Hz" } },
    perrault:   { name: "佩罗",         en: "Pierre Perrault",           years: "约 1608—1680", img: "assets/portraits/watercycle.webp", seal: "佩", tag: "雨量账本",     voice: { v: "zh-CN-YunyangNeural", r: "-5%",  p: "-10Hz" } },
    franklin:   { name: "富兰克林",     en: "Benjamin Franklin",         years: "1706—1790", img: "assets/portraits/ocean.webp",       seal: "富", tag: "湾流图",       voice: { v: "zh-CN-YunyangNeural", r: "-15%", p: "-28Hz" } },
    wegener:    { name: "魏格纳",       en: "Alfred Wegener",            years: "1880—1930", img: "assets/portraits/tectonics.webp",   seal: "魏", tag: "大陆漂移",     voice: { v: "zh-CN-YunjianNeural", r: "+8%",  p: "-8Hz" } },
    hutton:     { name: "赫顿",         en: "James Hutton",              years: "1726—1797", img: "assets/portraits/deeptime.webp",    seal: "赫", tag: "深时",         voice: { v: "zh-CN-YunyangNeural", r: "-16%", p: "-30Hz" } },
    xu:         { name: "徐霞客",       en: "Xu Xiake",                  years: "1587—1641", img: "assets/portraits/fluvial.webp",     seal: "徐", tag: "喀斯特",       voice: { v: "zh-CN-YunyangNeural", r: "-11%", p: "-20Hz" } },
    humboldt:   { name: "洪堡",         en: "Alexander von Humboldt",    years: "1769—1859", img: "assets/portraits/zonality.webp",    seal: "洪", tag: "垂直带谱",     voice: { v: "zh-CN-YunxiNeural",   r: "-4%",  p: "-5Hz" } },
    lehmann:    { name: "莱曼",         en: "Inge Lehmann",              years: "1888—1993", img: "assets/portraits/interior.webp",    seal: "莱", tag: "内核",         voice: { v: "zh-CN-XiaoxiaoNeural", r: "-2%", p: "+6Hz" } },
    lovelock:   { name: "洛夫洛克",     en: "James Lovelock",            years: "1919—2022", img: "assets/portraits/system.webp",      seal: "洛", tag: "盖亚假说",     voice: { v: "zh-CN-YunyangNeural", r: "-14%", p: "-26Hz" } },

    coriolis:   { name: "科里奥利",     en: "G.-G. de Coriolis",         years: "1792—1843", img: "assets/portraits/p-coriolis.webp",   seal: "科", tag: "旋转参考系",   voice: { v: "zh-CN-YunxiNeural",   r: "-6%",  p: "-8Hz" } },
    copernicus: { name: "哥白尼",       en: "Nicolaus Copernicus",       years: "1473—1543", img: "assets/portraits/p-copernicus.webp", seal: "哥", tag: "日心说",       voice: { v: "zh-CN-YunxiNeural",   r: "-14%", p: "-20Hz" } },
    keeling:    { name: "基林",         en: "Charles David Keeling",     years: "1928—2005", img: "assets/portraits/p-keeling.webp",    seal: "基", tag: "基林曲线",     voice: { v: "zh-CN-YunyangNeural", r: "-1%",  p: "-2Hz" } },
    rossby:     { name: "罗斯贝",       en: "Carl-Gustaf Rossby",        years: "1898—1957", img: "assets/portraits/p-rossby.webp",     seal: "罗", tag: "高空急流",     voice: { v: "zh-CN-YunyangNeural", r: "-2%",  p: "-4Hz" } },
    halley:     { name: "哈雷",         en: "Edmond Halley",             years: "1656—1742", img: "assets/portraits/p-halley.webp",     seal: "哈", tag: "蒸发量",       voice: { v: "zh-CN-YunjianNeural", r: "+3%",  p: "+2Hz" } },
    eckman:     { name: "埃克曼",       en: "Vagn Walfrid Ekman",        years: "1874—1954", img: "assets/portraits/p-eckman.webp",     seal: "埃", tag: "埃克曼螺旋",   voice: { v: "zh-CN-YunxiNeural",   r: "+2%",  p: "+3Hz" } },
    hess:       { name: "赫斯",         en: "Harry Hammond Hess",        years: "1906—1969", img: "assets/portraits/p-hess.webp",       seal: "赫", tag: "海底扩张",     voice: { v: "zh-CN-YunxiNeural",   r: "-5%",  p: "-9Hz" } },
    patterson:  { name: "帕特森",       en: "Clair Cameron Patterson",   years: "1922—1995", img: "assets/portraits/p-patterson.webp",  seal: "帕", tag: "铀铅测年",     voice: { v: "zh-CN-YunxiNeural",   r: "-1%",  p: "+5Hz" } },
    davis:      { name: "戴维斯",       en: "William Morris Davis",      years: "1850—1934", img: "assets/portraits/p-davis.webp",      seal: "戴", tag: "侵蚀循环",     voice: { v: "zh-CN-YunxiNeural",   r: "-2%",  p: "-3Hz" } },
    dok:        { name: "道库恰耶夫",   en: "Vasily Dokuchaev",          years: "1846—1903", img: "assets/portraits/p-dok.webp",        seal: "道", tag: "自然地带",     voice: { v: "zh-CN-YunyangNeural", r: "-12%", p: "-22Hz" } },
    gutenberg:  { name: "古登堡",       en: "Beno Gutenberg",            years: "1889—1960", img: "assets/portraits/p-gutenberg.webp",  seal: "古", tag: "地核边界",     voice: { v: "zh-CN-YunyangNeural", r: "-8%",  p: "-16Hz" } },
    margulis:   { name: "马古利斯",     en: "Lynn Margulis",             years: "1938—2011", img: "assets/portraits/p-margulis.webp",   seal: "马", tag: "协同演化",     voice: { v: "zh-CN-XiaoyiNeural",  r: "+2%",  p: "+4Hz" } },

    /* ---------- 其他人物（印章头像） ---------- */
    galileo:    { name: "伽利略",       en: "Galileo Galilei",           years: "1564—1642", seal: "伽", tag: "潮汐论证",   voice: { v: "zh-CN-YunxiNeural",   r: "-8%",  p: "-12Hz" } },
    newton:     { name: "牛顿",         en: "Isaac Newton",              years: "1643—1727", seal: "牛", tag: "落体偏东",   voice: { v: "zh-CN-YunyangNeural", r: "-6%",  p: "-14Hz" } },
    hipparchus: { name: "喜帕恰斯",     en: "Hipparchus",                years: "前 190—前 120", seal: "喜", tag: "岁差",     voice: { v: "zh-CN-YunyangNeural", r: "-17%", p: "-30Hz" } },
    kepler:     { name: "开普勒",       en: "Johannes Kepler",           years: "1571—1630", seal: "开", tag: "椭圆轨道",   voice: { v: "zh-CN-YunxiNeural",   r: "-3%",  p: "-4Hz" } },
    milankovic: { name: "米兰科维奇",   en: "Milutin Milanković",        years: "1879—1958", seal: "米", tag: "冰期旋回",   voice: { v: "zh-CN-YunyangNeural", r: "-7%",  p: "-12Hz" } },
    hays:       { name: "海斯 等三人",  en: "Hays, Imbrie & Shackleton", years: "1976",      seal: "海", tag: "深海岩芯",   voice: { v: "zh-CN-YunyangNeural", r: "-2%",  p: "-3Hz" } },
    tyndall:    { name: "丁达尔",       en: "John Tyndall",              years: "1820—1893", seal: "丁", tag: "红外吸收",   voice: { v: "zh-CN-YunjianNeural", r: "+6%",  p: "+6Hz" } },
    arrhenius:  { name: "阿伦尼乌斯",   en: "Svante Arrhenius",          years: "1859—1927", seal: "阿", tag: "手算灵敏度", voice: { v: "zh-CN-YunxiNeural",   r: "+4%",  p: "+6Hz" } },
    ipcc:       { name: "IPCC",         en: "政府间气候变化专门委员会",   years: "1988",      seal: "IPCC", tag: "气候评估", voice: { v: "zh-CN-YunyangNeural", r: "+0%",  p: "+0Hz" } },
    paris:      { name: "巴黎协定",     en: "Paris Agreement",           years: "2015",      seal: "巴黎", tag: "全球治理", voice: { v: "zh-CN-XiaoxiaoNeural", r: "+0%", p: "+2Hz" } },
    ferrel:     { name: "费雷尔",       en: "William Ferrel",            years: "1817—1891", seal: "费", tag: "第二圈环流", voice: { v: "zh-CN-YunyangNeural", r: "-9%",  p: "-15Hz" } },
    bjerknes:   { name: "皮叶克尼斯",   en: "Vilhelm Bjerknes",          years: "1862—1951", seal: "皮", tag: "锋面气旋",   voice: { v: "zh-CN-YunjianNeural", r: "+2%",  p: "-2Hz" } },
    lorenz:     { name: "洛伦茨",       en: "Edward Lorenz",             years: "1917—2008", seal: "洛", tag: "蝴蝶效应",   voice: { v: "zh-CN-YunxiNeural",   r: "+1%",  p: "+2Hz" } },
    aristotle:  { name: "亚里士多德",   en: "Aristotle",                 years: "前 384—前 322", seal: "亚", tag: "泉水猜想", voice: { v: "zh-CN-YunyangNeural", r: "-20%", p: "-38Hz" } },
    dalton:     { name: "道尔顿",       en: "John Dalton",               years: "1766—1844", seal: "道", tag: "全球账",     voice: { v: "zh-CN-YunxiNeural",   r: "-1%",  p: "+0Hz" } },
    isotope:    { name: "同位素示踪",   en: "Stable isotope tracing",    years: "1960s",     seal: "同位", tag: "水汽指纹", voice: { v: "zh-CN-XiaoyiNeural",  r: "+0%",  p: "+0Hz" } },
    grace:      { name: "GRACE",        en: "重力恢复与气候实验卫星",     years: "2002",      seal: "GRACE", tag: "太空称水", voice: { v: "zh-CN-YunyangNeural", r: "+2%",  p: "+2Hz" } },
    ponce:      { name: "庞塞·德莱昂",  en: "Juan Ponce de León",        years: "1474—1521", seal: "庞", tag: "初遇湾流",   voice: { v: "zh-CN-YunjianNeural", r: "+4%",  p: "-6Hz" } },
    maury:      { name: "莫里",         en: "Matthew Fontaine Maury",    years: "1806—1873", seal: "莫", tag: "海洋图",     voice: { v: "zh-CN-YunyangNeural", r: "-5%",  p: "-8Hz" } },
    stommel:    { name: "斯托梅尔",     en: "Henry Stommel",             years: "1920—1992", seal: "斯", tag: "温盐环流",   voice: { v: "zh-CN-YunxiNeural",   r: "-3%",  p: "-2Hz" } },
    broecker:   { name: "布勒克",       en: "Wallace Broecker",          years: "1931—2019", seal: "布", tag: "大洋传送带", voice: { v: "zh-CN-YunjianNeural", r: "+8%",  p: "+8Hz" } },
    bacon:      { name: "培根",         en: "Francis Bacon",             years: "1561—1626", seal: "培", tag: "海岸线吻合", voice: { v: "zh-CN-YunyangNeural", r: "-13%", p: "-24Hz" } },
    skeptic:    { name: "纽约会场",     en: "1926 年的反对者",            years: "1926",      seal: "论", tag: "质疑驱动力", voice: { v: "zh-CN-YunjianNeural", r: "-4%",  p: "-10Hz" } },
    holmes:     { name: "霍姆斯",       en: "Arthur Holmes",             years: "1890—1965", seal: "霍", tag: "地幔对流",   voice: { v: "zh-CN-YunyangNeural", r: "-6%",  p: "-10Hz" } },
    vine:       { name: "瓦因-马修斯",  en: "Vine & Matthews",           years: "1963",      seal: "瓦", tag: "磁条带",     voice: { v: "zh-CN-YunxiNeural",   r: "+3%",  p: "+4Hz" } },
    wilson:     { name: "威尔逊",       en: "J. Tuzo Wilson",            years: "1908—1993", seal: "威", tag: "转换断层",   voice: { v: "zh-CN-YunjianNeural", r: "+1%",  p: "-4Hz" } },
    steno:      { name: "斯泰诺",       en: "Nicolaus Steno",            years: "1638—1686", seal: "斯", tag: "叠覆律",     voice: { v: "zh-CN-YunyangNeural", r: "-11%", p: "-18Hz" } },
    werner:     { name: "维尔纳",       en: "Abraham Werner",            years: "1749—1817", seal: "维", tag: "水成论",     voice: { v: "zh-CN-YunyangNeural", r: "-10%", p: "-18Hz" } },
    smith:      { name: "史密斯",       en: "William Smith",             years: "1769—1839", seal: "史", tag: "化石对比",   voice: { v: "zh-CN-YunxiNeural",   r: "-6%",  p: "-6Hz" } },
    lyell:      { name: "莱尔",         en: "Charles Lyell",             years: "1797—1875", seal: "莱", tag: "均变论",     voice: { v: "zh-CN-YunyangNeural", r: "-8%",  p: "-14Hz" } },
    boltwood:   { name: "博尔特伍德",   en: "Bertram Boltwood",          years: "1870—1927", seal: "博", tag: "放射性时钟", voice: { v: "zh-CN-YunxiNeural",   r: "+0%",  p: "+2Hz" } },
    gilbert:    { name: "吉尔伯特",     en: "Grove Karl Gilbert",        years: "1843—1918", seal: "吉", tag: "平衡剖面",   voice: { v: "zh-CN-YunjianNeural", r: "+2%",  p: "-6Hz" } },
    penck:      { name: "彭克",         en: "Walther Penck",             years: "1888—1923", seal: "彭", tag: "抬升速率",   voice: { v: "zh-CN-YunjianNeural", r: "-12%", p: "-25Hz" } },
    hack:       { name: "哈克",         en: "John T. Hack",              years: "1925—1994", seal: "哈", tag: "动态平衡",   voice: { v: "zh-CN-YunxiNeural",   r: "+2%",  p: "+0Hz" } },
    cosmo:      { name: "宇宙成因核素", en: "Cosmogenic nuclides",       years: "1990s",     seal: "核", tag: "侵蚀计时",   voice: { v: "zh-CN-XiaoyiNeural",  r: "+2%",  p: "+2Hz" } },
    walter:     { name: "瓦尔特",       en: "Heinrich Walter",           years: "1898—1989", seal: "瓦", tag: "大陆度",     voice: { v: "zh-CN-YunyangNeural", r: "-7%",  p: "-14Hz" } },
    zhu:        { name: "竺可桢",       en: "Zhu Kezhen",                years: "1890—1974", seal: "竺", tag: "中国区划",   voice: { v: "zh-CN-YunyangNeural", r: "-13%", p: "-24Hz" } },
    global:     { name: "全球山地研究", en: "Worldwide mountain studies", years: "20 世纪后期", seal: "球", tag: "带谱普适性", voice: { v: "zh-CN-XiaoxiaoNeural", r: "+0%", p: "-2Hz" } },
    moho:       { name: "莫霍洛维奇",   en: "Andrija Mohorovičić",       years: "1857—1936", seal: "莫", tag: "莫霍面",     voice: { v: "zh-CN-YunjianNeural", r: "+5%",  p: "+4Hz" } },
    bullen:     { name: "布伦",         en: "Keith Bullen",              years: "1906—1976", seal: "布", tag: "分层模型",   voice: { v: "zh-CN-YunyangNeural", r: "-9%",  p: "-16Hz" } },
    tomo:       { name: "层析成像",     en: "Seismic tomography",        years: "1970s",     seal: "CT", tag: "地幔透视",  voice: { v: "zh-CN-YunxiNeural",   r: "+0%",  p: "-2Hz" } },
    song:       { name: "宋晓东",       en: "Xiaodong Song",             years: "1996",      seal: "宋", tag: "内核旋转",   voice: { v: "zh-CN-YunxiNeural",   r: "+5%",  p: "+4Hz" } },
    nasa:       { name: "NASA",         en: "布雷瑟顿报告",               years: "1986",      seal: "NASA", tag: "地球系统科学", voice: { v: "zh-CN-YunyangNeural", r: "+1%", p: "+0Hz" } },
    rockstrom:  { name: "罗克斯特伦",   en: "Johan Rockström",           years: "2009—2023", seal: "罗", tag: "行星边界",   voice: { v: "zh-CN-YunxiNeural",   r: "+6%",  p: "+8Hz" } }
  };

  function of(key) { return P[key] || null; }
  function nameOf(key) { const p = P[key]; return p ? p.name : ""; }
  function imgOf(key) { const p = P[key]; return p ? (p.img || "") : ""; }
  function sealOf(key) { const p = P[key]; return p ? (p.seal || (p.name || "").slice(0, 1)) : ""; }

  window.PEOPLE = P;
  window.GeoPeople = { of, nameOf, imgOf, sealOf };
})();
