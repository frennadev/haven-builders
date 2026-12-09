// Elysium mainnet addresses.
import type { Address } from "viem";

export interface HavenAddresses {
  poolManager: Address;
  v4Quoter: Address;
  curveFactory: Address;
  curveRouter: Address;
  curveFees: Address;
  curveHook: Address;
  quote2Factory: Address;
  quote2Router: Address;
  quote2Fees: Address;
  quote2Hook: Address;
  /** The quote2 opening batch: settles a new stock-quoted coin's opening window so trading can open. */
  quote2Batch: Address;
  factory: Address;
  router: Address;
  creatorFees: Address;
  hook: Address;
  quoteFactory: Address;
  quoteRouter: Address;
  quoteFees: Address;
  quoteHook: Address;
  stockZap: Address;
  /** HavenIntegratorRouter. Undefined until it is deployed and recorded in the deployment file. */
  integratorRouter?: Address;
}

export const MAINNET_ADDRESSES: HavenAddresses = {
  poolManager: "0xE2e105d3F7209A9DA11f83cCf3E7398a753823F1",
  v4Quoter: "0x379F556c5a748BD7Cc9baF0F7A344094Ac1814f5",
  curveFactory: "0xE1a595fdC8271e4BB03E55C5D5F7153F5F64D68F",
  curveRouter: "0x3C26BBB203E466125Cb62c9EC0aCD1808dE96b11",
  curveFees: "0x1835F501Cb2b3A1F8Dd919C99A6D7F90c5E0f00b",
  curveHook: "0xe77F54abb17d56Ab65f623d074B4eBed598AaAcc",
  quote2Factory: "0x8a2cA09E0F77cc2382ED7154316632461ded5bC4",
  quote2Router: "0x58bc89B1dF3eb07613F75d65e8C622Ce08C2ED96",
  quote2Fees: "0x8898Cf99052a40735E6A3D3a6c661cd04eA4Bf0d",
  quote2Hook: "0xca60Fe0eCfccE335b6D3594649Ec0E726379eaCC",
  quote2Batch: "0x217E921A348992b78C340B5B24A49489F40CF164",
  factory: "0x794085Cb3394259EcC900F9538AA63fFEDF944e8",
  router: "0x348277f4227Bc818e4D296922f45BBFF8A44371a",
  creatorFees: "0xE5f47216068EED305c21462F94F96B0b9bC8b191",
  hook: "0x4D7912F41cD1bB399bb81E96a07E7b5e3b666ACc",
  quoteFactory: "0xaDe7E97267b0250EB96fc33E6cb8AA3B0FA5F3Ba",
  quoteRouter: "0x598Ee8586187d160289e39795eb322100a89B8D1",
  quoteFees: "0xD5Fefb394311456121A5487bBBA6fd17a465A15b",
  quoteHook: "0x250f0cA027560Ac162040CcAc8738f3E90E76AcC",
  stockZap: "0x10aD9F34E250b8caC67A77993f66D5f836Cc82A0",
  integratorRouter: "0xDF49092124646Be37e27193dBa35E8EF2fCDd19d",
};

export const CURVE_FIRST_ID = 3000000n;
export const QUOTE2_FIRST_ID = 2000000n;
export const QUOTE_FIRST_ID = 1000000n;

export interface StockToken {
  symbol: string;
  name: string;
  /** The trade.xyz market the vault prices it from. */
  underlying: string;
  token: Address;
  vault: Address;
  decimals: 18;
  logo: string;
  metadataURI: string;
}

/** Haven stock tokens. */
export const STOCK_TOKENS: readonly StockToken[] = [
  { symbol: "hNVDA", name: "NVIDIA", underlying: "xyz:NVDA", token: "0xa6cbf3682573f96ae4ba7d55afd4c5b53566be5c", vault: "0x4b70b9af3f8004a05c58f9aea32ffcc46f4bda5c", decimals: 18, logo: "ipfs://bafkreidvmnce7xzvdfhzkbka3df6h4sfqhuhph4qbh5pmx5iaf7qhto5hu", metadataURI: "ipfs://bafkreicmp5zfa5skozyqjyjltd66gabvaqzldrjcarmk7igim6ltduzliu" },
  { symbol: "hTSLA", name: "Tesla", underlying: "xyz:TSLA", token: "0x0dfc0a4bb1aaf87348eba97b6179cccfbcfac888", vault: "0x47a341d5facb51891542ea67227f62281f4dab91", decimals: 18, logo: "ipfs://bafkreiggpgpljwaez34npbx6fqlvydef2wx73ysb433mwqrazspscgfhoy", metadataURI: "ipfs://bafkreifsijd53ar6ygccvqneokhxtsrabu3dxli2s6ih443u7fet7blekm" },
  { symbol: "hSPCX", name: "SpaceX", underlying: "xyz:SPCX", token: "0x90b30fe61eb905fda14017b225478391d91330f8", vault: "0xd2aa845b1eedace7c413dd29b983373613d5fc2d", decimals: 18, logo: "ipfs://bafkreif3klhi5rmlg7ztejtt7efatyugqnmf3fgosnqreilb6vttujldwm", metadataURI: "ipfs://bafkreidv6a2tzhxzmpnqifw4crhow67wti2jios2zqyjt6jolzyhq4koba" },
  { symbol: "hAAPL", name: "Apple", underlying: "xyz:AAPL", token: "0x2e997247b6d856581088d056ea3049e6aa77c468", vault: "0xce351ffa5a20b8393102f51823393c7858d96ba0", decimals: 18, logo: "ipfs://bafkreiae5vhmuqni7dec6c4cxuskeqwopbsmloa5k43rauxwq34h7e5xm4", metadataURI: "ipfs://bafkreiafaouan2jtvfhpqxyuu2us45wsipfzks6ois23qbsdivzbftori4" },
  { symbol: "hSMSN", name: "Samsung Electronics", underlying: "xyz:SMSN", token: "0x390aaab1334467269ede052273e345fe57eb46d6", vault: "0xc4ebd65b91eeeee9989b54da10fd19b33e0b4265", decimals: 18, logo: "ipfs://bafkreieecpdnklr3jqsdnaxlbk7nim2fr2jhvmwhviyh4rb7fiymaj7zf4", metadataURI: "ipfs://bafkreib7n3z53uhfh47kh3o5kisj7rk6jrngpth2s724nbybtq2su3b5cu" },
  { symbol: "hNBIS", name: "Nebius", underlying: "xyz:NBIS", token: "0xce0f077600af6bf49311e0763382ff2c442d0399", vault: "0xe9fcdf9e029493d30e2c64a172a904c3f4a99638", decimals: 18, logo: "ipfs://bafkreibwzgpmycxfeqwazn7bugts5jmp5etcpzm6icfz6fvvcnm4uzy2fe", metadataURI: "ipfs://bafkreiftviojxvgztregsy5yzreeyss2klof2ki6hncbhb42czw5hvqalu" },
  { symbol: "hKIOXIA", name: "Kioxia", underlying: "xyz:KIOXIA", token: "0x66d01953ac415292c00c2b31d1fe7f4ddd35c8eb", vault: "0xc11319e778202b9647df0312139c6516df4fc0c6", decimals: 18, logo: "ipfs://bafkreid4wvsumj744az7ptxearsrfv2y7f3lpfvq4ayi7efxs65n4qegmu", metadataURI: "ipfs://bafkreidwy2uxe5opwgx46mv3drlluxfkhml3mupt4qflovqtrt3qaoszdy" },
  { symbol: "hCXMT", name: "CXMT", underlying: "xyz:CXMT", token: "0x8bd55f24763b3e5e52ea4956efc2440255c2f447", vault: "0xd7def4bf1cf0763a8bffd869f42960e25dd6eae6", decimals: 18, logo: "ipfs://bafkreicfghswveplwqve6m5nbxswpenr37d4632flroo3v2bapr4kkd4ve", metadataURI: "ipfs://bafkreidn7nqx3jx2s6ptqtvcbyqijdtvlami6xozsjqpvmxtjcvoqdrnk4" },
  { symbol: "hMINIMAX", name: "MiniMax", underlying: "xyz:MINIMAX", token: "0xd6dee8ffdd763f9e90799f50ada4775d6eb67bfa", vault: "0xd5721bd4acdfd3fcd0163628dee9fb2119cc4859", decimals: 18, logo: "ipfs://bafkreih3vdjqlglc6qr2yq2eeyckhzjhlen5s5xclycdfbdphfh22fipsa", metadataURI: "ipfs://bafkreici3a4hqg47ijqu3dzovba64n6aqoe6rpsnz5m56x2hticgg6hhca" },
  { symbol: "hAMD", name: "AMD", underlying: "xyz:AMD", token: "0xe7a2895a8e4012608c315af59819c90fc41797cc", vault: "0x6a4ad94ce29a114d64819c1dd62470540e8d6cf7", decimals: 18, logo: "ipfs://bafkreidfiks7nwxae7pks6jcf4ik7ak3ys4owfxiiehvqawo7eazucq4vm", metadataURI: "ipfs://bafkreiee73dt343tibjziyxdvgqsdpct5ra562crune6wnct3cxbrztkhy" },
  { symbol: "hCRWV", name: "CoreWeave", underlying: "xyz:CRWV", token: "0x829c5fe683f3b75e0381503b1b113efd2995e0ec", vault: "0x4924e996039d73dc9e0213aaa7d2a2a076da371a", decimals: 18, logo: "ipfs://bafkreigpv5eg2xsshomn5zag3kqmjmxx2fr7fwdwmlzap3skaq7ypyhlsm", metadataURI: "ipfs://bafkreib7ec76r5giqeoyrifis74efebpg2oa4qryo4wg44xjmye4m7xllu" },
  { symbol: "hNET", name: "Cloudflare", underlying: "xyz:NET", token: "0x716a875a7bcbf60ec4d237c9b2ae89888dc2f410", vault: "0x9ae041110ca9fc29922615945bd225bca7899ed3", decimals: 18, logo: "ipfs://bafkreieux5yfgkny64m4rcfbp2p3x2gh7jxpk5ey4xfdcj6wv6sturcbh4", metadataURI: "ipfs://bafkreibkcr6cct245p6x4yt2cr7so3hmljnuk7g4vyd6dwmnvvyvibimam" },
  { symbol: "hUNITREE", name: "Unitree", underlying: "xyz:UNITREE", token: "0x29d6035e020fd3707abacbec02685ab414be6d85", vault: "0x85daa3cdfc4d257273b05c64c1d1999f638a488f", decimals: 18, logo: "ipfs://bafkreih7f74qy32k6eyyxrugqkyrg5pvd5w7fovmjmzcdh6tqv7iftxrsq", metadataURI: "ipfs://bafkreibyw6pebuddu5twf6wyj7cffrqrghqhr4ttttmezlmvpabqwjhoqa" },
  { symbol: "hMRNA", name: "Moderna", underlying: "xyz:MRNA", token: "0x061a39fedcf1524a1d8f8f17c93f250ab396220c", vault: "0x8967f2f92cd0b570461f25c2fc30ae3db1204803", decimals: 18, logo: "ipfs://bafkreidrxqchngtxe7s7khxd2oi53tirbg2sayw2bvgd6lzq32zqzvaimq", metadataURI: "ipfs://bafkreigedd5amqws7bxgaffoxa5n4abtccpuoa57yfaucqfdwmrnqugs7q" },
  { symbol: "hZHIPU", name: "Zhipu AI", underlying: "xyz:ZHIPU", token: "0x8ad523c5b964ed8df9a60225dac6890cecf1e0a1", vault: "0x6e1b8b5d688079a4cd10eec86b30cc4330e80b4e", decimals: 18, logo: "ipfs://bafkreigymbnbggeldpcllaj5lp6koxtzahnnu4ac2srxsxtdmdwmb6q7hi", metadataURI: "ipfs://bafkreienbjyijbxfsq34hzxpwbxu3odhfhsbmzhswrrae22jmsxrhchfvq" },
  { symbol: "hIREN", name: "IREN", underlying: "xyz:IREN", token: "0x7c133817c8af57242dbddd505f0b2cdc8162ed4a", vault: "0x64e2690142c7ea37e7a26c9d10bbd1236d9b92e0", decimals: 18, logo: "ipfs://bafkreicma7fih25uccxdiesegmnrqemkctptqxk3l7iepupemmitavmdpa", metadataURI: "ipfs://bafkreich3xmubwb5frhgslppn5ofzhnqxwgdw76thkdty34mxkq3ycb634" },
  { symbol: "hCBRS", name: "Cerebras", underlying: "xyz:CBRS", token: "0x6ebadc9d7d1a24efbe9604aca45c9aaafed243dc", vault: "0x79c76cfb3ef6932ee7cc33b0a5bb98a07be7dd23", decimals: 18, logo: "ipfs://bafkreienohslm3i7memkpk6uhdlvswzck7gixywnj2umdylmypn2upzc2i", metadataURI: "ipfs://bafkreifamaq3t3qgwkkq63ub2panbjmqmlb75bvu6b37zkgsbk2kbuetp4" },
  { symbol: "hBE", name: "Bloom Energy", underlying: "xyz:BE", token: "0x566d499a3b1a037be6be094dc3445bdbe4ff398a", vault: "0xc5ceea9aa2b9ef22e650635e4d2570cf30eb1c9a", decimals: 18, logo: "ipfs://bafkreidundkancmdt3kxljcjhxk5s6iclcnyxdm65maz3c2p5zwoun7kja", metadataURI: "ipfs://bafkreih3mojczdpqcssczngpmdop65kfd2zkh3nc5uusu4e2b25tmnuoda" },
  { symbol: "hMRVL", name: "Marvell", underlying: "xyz:MRVL", token: "0xc2f925c0145966daf9b4ecf69937fab3c2e6e296", vault: "0x40c05b95c108a1d34de64fa179371218f791d633", decimals: 18, logo: "ipfs://bafkreifzf4buf3uzhoizekebvltgimzgv5dkahcusaxzvybjzgyydwibbe", metadataURI: "ipfs://bafkreiao33t3eingqd4uchgju45bfm7wjbp5lohe2pk7vzmntnmn6jadsy" },
  { symbol: "hBB", name: "BlackBerry", underlying: "xyz:BB", token: "0xdf943954fb0962274071e15f6e5e557b1163324e", vault: "0x4a01e27b65c8e74816662a3035fdf7b05203a028", decimals: 18, logo: "ipfs://bafkreiaukvphh5eppxxft5jfdg75arp4mrelbkn7xuep5bxcftkc2gjcvq", metadataURI: "ipfs://bafkreigi3gxz2rbbej5fun2v7f6gnez37obz6lnrrwylm5auglsn5myi3q" },
  { symbol: "hARM", name: "Arm", underlying: "xyz:ARM", token: "0x6d04c76d8813fb55e1305412ca561ed9d6553146", vault: "0x987be930ca1b011e2988b3faf9a696a5b1cd0679", decimals: 18, logo: "ipfs://bafkreigprfcbcwcjl5s6yvl4cs4axcd6fti45xietgptfuzu7el4twuxju", metadataURI: "ipfs://bafkreicjvgvwgo7tmr6xjlu6pkru4tijgsrze66icr5o5tyfsm4364jzqi" },
  { symbol: "hTSM", name: "TSMC", underlying: "xyz:TSM", token: "0x5d4e7c9242647a538feef70223a123014ac16114", vault: "0xc952a4f509a8aec911fda67f09e5d63fdba62780", decimals: 18, logo: "ipfs://bafkreignjbzanluq2ezffb5xh6b4ezzxa3zbat5lrst2dzpmcmkx32cmbq", metadataURI: "ipfs://bafkreifkwfkll6xpiv4weketwwtxgv2xwxzl7fwe5ieo4gkerhbrzcsbau" },
  { symbol: "hDELL", name: "Dell", underlying: "xyz:DELL", token: "0x66c30d670530b0ac15127500e62d0e7f0c01285e", vault: "0xe87cc670a425d16386dea6b5584086ce9bcf3517", decimals: 18, logo: "ipfs://bafkreibqck6b5evsigdxjlnyvfz6jvf4h4vkex7pq6mxjsexgrf4ynzcda", metadataURI: "ipfs://bafkreih66rlz5h7trhi4nu4dkuqaj2rxch27don3l3v2jucaldryk4fdgu" },
  { symbol: "hQNT", name: "Quantinuum", underlying: "xyz:QNT", token: "0x4eb826d755a51ba1f03dc450125e90c89b4b83bc", vault: "0x747186438cf2fb3752570d4bbb8570995b80b248", decimals: 18, logo: "ipfs://bafkreia7xduzwawmdmrjtbyrjxr53gmmyf5imac72yoapfqstxrwb4m25y", metadataURI: "ipfs://bafkreibtjfyhbpsg4dextv67jfccmzj6njqiwqolktbahxokka556zgok4" },
  { symbol: "hRKLB", name: "Rocket Lab", underlying: "xyz:RKLB", token: "0x20d3eab6701b1e1fb92057154fef69ea38cf0889", vault: "0x283f4fb2261ad1bdb568edd3b2ed64797a39e83d", decimals: 18, logo: "ipfs://bafkreie7fv227b23xwoa7nwtjbdb7i4jmh42obe53kv6vfbltsvxr4usii", metadataURI: "ipfs://bafkreiasnhiibj3xmzyunkzxdtkgyzz6mnd3rxkgqyh2t4sd7lgc7aqshy" },
  { symbol: "hLITE", name: "Lumentum", underlying: "xyz:LITE", token: "0x1ce1d7876f49ea81b0027c0f40163eb45b5c6921", vault: "0x75a1485636b2668aa3f8ac891eb921617d59f359", decimals: 18, logo: "ipfs://bafkreieukwo7ojku7qbitm327ymmujdnlvxfn5pmlrtsngmppp2lskxu3e", metadataURI: "ipfs://bafkreietveagjdoz5la6npuizmfukjvfr3bbntfdhjva5sbw5z37gunrhe" },
  { symbol: "hSOFTBANK", name: "SoftBank Group", underlying: "xyz:SOFTBANK", token: "0x776f3d725390c14ccb8952d055abf8abf946e9dc", vault: "0x7135f15c6d54ebb4d2cc20226271d0da6d7d6655", decimals: 18, logo: "ipfs://bafkreic4mg3zp6rckdg24wmdnwgbib3xdjdvyesiayqxflvgblhsa5723y", metadataURI: "ipfs://bafkreievh2k54julh3z5wjzu3gs3527i2bbelphhjaprhx5v7xsdqjktmu" },
  { symbol: "hGOOGL", name: "Alphabet", underlying: "xyz:GOOGL", token: "0x2f3b38900d1dc997905ee488385ac60d10b3f7f0", vault: "0x02070ac882c56e22008e17245daf20d04503608d", decimals: 18, logo: "ipfs://bafkreidwdxjsfshrfgar4d6kdwhyjuf64nb54nipsxgjit2r2wqgftkvky", metadataURI: "ipfs://bafkreibm6zbd4urec6alqwizr2zt4xf7fvvlli7yb2kmzv5qksnuyrkhhe" },
  { symbol: "hMSFT", name: "Microsoft", underlying: "xyz:MSFT", token: "0x3246bec2553fe6b64d46b045a1377789b6348987", vault: "0x03dd77a1f11195caa0598ef4b190ce897be62f5c", decimals: 18, logo: "ipfs://bafkreianjpejfo2ldixjlyb3eqgfxx7rydxuwohv7c2255viwsg2yrl7wi", metadataURI: "ipfs://bafkreiejnuettflekvgsi46wjxj6bidhxkad2epz4kv7xopsqwncx4wlai" },
  { symbol: "hAMZN", name: "Amazon", underlying: "xyz:AMZN", token: "0xff090006b0e9802108027ea78dfdc0dafaab96d6", vault: "0x05354e82e0d7f940124c6cb40686c967053bc023", decimals: 18, logo: "ipfs://bafkreiaap5wxyje3xvzyfo7r5ybdcyreu7gs3ujxwbpha6lhspkqhowpru", metadataURI: "ipfs://bafkreibrnxbgx4ndyqbntmcculoxjy2obj2ttu6vlgopwm547cmyl7du2a" },
  { symbol: "hANT", name: "Anthropic", underlying: "xyz:ANT", token: "0x92299c7e29d33eb1c95698ab7ed9aaf65190ceb8", vault: "0x280991bd063200228cc3c348f5b7db2028b6c43a", decimals: 18, logo: "ipfs://bafkreifk3qipiwmv625rmzqypkaeah4spraiuffd4336raiqpbecldxb24", metadataURI: "ipfs://bafkreifc2xjql6tq2pb3l7tq3f5szxmwbwz5zcyuvzhxeaz6qnt2ja4vha" },
  { symbol: "hMETA", name: "Meta Platforms", underlying: "xyz:META", token: "0xd9d0b8425dbca0218e55363545ed69550c5a6b6f", vault: "0x384f857b6dfd1072ebcab2832f271c0325d4d4f3", decimals: 18, logo: "ipfs://bafkreigjxyfrc4xanqlu4lova2unkekvwcicmepe5rlhefxskow47hpszq", metadataURI: "ipfs://bafkreidnszkv7zwyspczaa74satqjfchtnziutiztd5pzhzk3zcbxrptbi" },
  { symbol: "hAVGO", name: "Broadcom", underlying: "xyz:AVGO", token: "0xd481b8d0c0a642ec68494ab6a333e30078a2b8cf", vault: "0x8768bbec2426584389ab0ed6df1f03abd985ecd8", decimals: 18, logo: "ipfs://bafkreig2wzmeo5f3g4d4qrvdjj7bhi2gbietuz7czuvw2k2rn43d4m2mea", metadataURI: "ipfs://bafkreigeurslisery5uiwsyba3yln55rgzxhjucnc2yay6p66cywifbed4" },
  { symbol: "hLLY", name: "Eli Lilly", underlying: "xyz:LLY", token: "0x3cc2c0664c918675d312ec82769076273803aa3d", vault: "0x730f02131f0da4d1f951b64e97d32c28c0feaeeb", decimals: 18, logo: "ipfs://bafkreibfauxkaadxb6k6qnwukvhsmzdbqewrbx5pis2xflywrrn462wqyu", metadataURI: "ipfs://bafkreidft3ci5smpbztmingug462brntusi3fdsmr6ubi4uqz2u62bfs6m" },
  { symbol: "hMU", name: "Micron Technology", underlying: "xyz:MU", token: "0xfa7fd68077eb0c951afcdf0c5d5304007e984f0a", vault: "0x14568a156bc6983532e92773d5459f0f4c682ae3", decimals: 18, logo: "ipfs://bafkreicnbactcy2vmo6jqgzyr4yu32hvnfoksfuowxqznezm3jnskrdfjq", metadataURI: "ipfs://bafkreiahlqu4vsvoprkwc5p3t4b7w5uu3q44ex4zkaf4s47onalyzzussy" },
  { symbol: "hSKHX", name: "SK hynix", underlying: "xyz:SKHX", token: "0x661710e25c526b66a3d31b94854aad4f2ba0ba1b", vault: "0x827fa51ee36a015596dbda598e8e4d00f7f1110f", decimals: 18, logo: "ipfs://bafkreiglc3py3ldvv6l2h7zsfoo62zt7iag6nvnft2pdv3d42jabw4q53i", metadataURI: "ipfs://bafkreifezc342xyqkmtnamubea6a46flawrqagvum2jbcovewxgtgx66de" },
  { symbol: "hASML", name: "ASML", underlying: "xyz:ASML", token: "0x6d2e9047bf7a6e2f7515141c2e7b4f49c6fb5186", vault: "0x47b0c6669a59b3f31222d4bc8846ba48df68b541", decimals: 18, logo: "ipfs://bafkreia7exk5zzzyk6w6bmkqwyv4o7h6hc74abflvb4vs4nhdsku3v3rla", metadataURI: "ipfs://bafkreianduydhnug6inanj2qb54i5rmtcecz6c5tfy7dbnlhbovkkjct6m" },
  { symbol: "hPLTR", name: "Palantir", underlying: "xyz:PLTR", token: "0xc7cebdb80a102f0f6fc570bf050dbd004e4987b7", vault: "0x0af99a301c95bbb3059e365f91643b8b363ae004", decimals: 18, logo: "ipfs://bafkreid6pd4ioyyxa3z4m45qc3xgih73fkvljkvz2xmgjcriirvpyzbahi", metadataURI: "ipfs://bafkreihvbnkotzvvgyisyj2772uaomcudnobmbu4qjy3ihxs36aeango7i" },
  { symbol: "hINTC", name: "Intel", underlying: "xyz:INTC", token: "0x7cb56a5f66e804396bd919f4212fa00051ed6d5e", vault: "0x72328cd5c04ff42cbb330daf979bb63b01a17ecc", decimals: 18, logo: "ipfs://bafkreifrilgujjqfpxa4btg5aqqzf2gzwhre45xgldujalwfv42cdqss3u", metadataURI: "ipfs://bafkreielyy6pm4t6zfc422eawpsdleikwziyncjvn7yyx4ih2aia5dczma" },
  { symbol: "hORCL", name: "Oracle", underlying: "xyz:ORCL", token: "0xd7f8c361fe2c8d0e752d61e7f7b71cd60c5e2ee4", vault: "0x1dd1690bb10ba0fc828e8108833180e46c9e624e", decimals: 18, logo: "ipfs://bafkreiab7khxeeavqgmwmj3zzfdziuzsz5lmfgbe7i2ug2z26ciuwmatoa", metadataURI: "ipfs://bafkreias6hlo3leie3t74dwsbowbbu55mx5fhsypwnkdpbj3o2u6m5siyu" },
];
