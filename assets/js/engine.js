/*!
 * SajuEngine 1.0.0 — 한국 기준 사주(四柱八字) 계산 엔진 (단일 파일, 네트워크·시간대 의존 없음)
 * 전역: window.SajuEngine (Node 에서는 module.exports)
 * 포함 자료:
 *  - 12절 절입 시각표 1899~2101: VSOP87(astronomia, MIT) 기반 자체 천문 계산으로 생성
 *  - 한국 법정시·서머타임 전환표: IANA tz database(Asia/Seoul, 퍼블릭 도메인)
 *  - 한국 음력 월표 1899~2050: korean-lunar-calendar(MIT, (c) Jinil Lee) 의 KASI 기반 표에서 추출,
 *    2051~2100 은 자체 천문 계산(근삿값)
 * 이 파일은 engine-src/scripts/build.js 가 만든다. 직접 고치지 말 것.
 */
"use strict";
var SajuEngine = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/data.generated.js
  var require_data_generated = __commonJS({
    "src/data.generated.js"(exports, module) {
      "use strict";
      module.exports = {
        // 한국 법정시 전환표 [UTC 유닉스초부터, UTC 대비 초, 서머타임 여부] (tz database 2025c, Asia/Seoul)
        TZ: [[-1e11, 30472, 0], [-1948782472, 30600, 0], [-1830414600, 32400, 0], [-68121e4, 36e3, 1], [-672228e3, 32400, 0], [-654771600, 36e3, 1], [-640864800, 32400, 0], [-623408400, 36e3, 1], [-609415200, 32400, 0], [-588848400, 36e3, 1], [-577965600, 32400, 0], [-498128400, 30600, 0], [-462702600, 34200, 1], [-451733400, 30600, 0], [-429784200, 34200, 1], [-418296600, 30600, 0], [-399544200, 34200, 1], [-387451800, 30600, 0], [-368094600, 34200, 1], [-356002200, 30600, 0], [-336645e3, 34200, 1], [-324552600, 30600, 0], [-305195400, 34200, 1], [-293103e3, 30600, 0], [-264933e3, 32400, 0], [547578e3, 36e3, 1], [560883600, 32400, 0], [579027600, 36e3, 1], [592333200, 32400, 0]],
        // 12절 절입 시각. 연도별 12개(소한·입춘·…·대설), 각 4글자 36진수 = 그 해 1월 1일 00:00 UTC 부터의 분(반올림)
        JIE_FIRST: 1899,
        JIE_LAST: 2101,
        JIE: "050h11s71yv22wg93uma4ta55s7l6r3o7pno8nok9l4nai3t05a4121s1z4m2wpt3uvv4tjr5sha6rdf7pxh8nyd9legaidk05jt12bg1zeb2wzk3v5q4tto5sr86rna7q7a8o869loaainh05ts12le1zo82x9d3vff4u385t0m6rwm7qgm8ohl9lxuaix5063k12v71zxz2xj23vp14ucv5tad6s6g7qqi8ori9m7paj6z06dd1350207s2xsv3vyv4ump5tk86sgc7r0e8p1c9mhhajgp05j312as1zdm2wyq3v4q4tsi5spw6rlx7q5y8o6w9ln2aimb05sp12kg1znc2x8j3vek4u2d5szr6rvs7qfs8ogr9lwzaiw9062n12ub1zx32xi73vo64ubx5t9b6s5c7qpe8oqf9m6oaj5z06cd133z206q2xrs3vxq4ulj5tj06sf37qz48p039mgaajfk05hx129l1zcd2wxh3v3j4tre5sow6rky7q4z8o5v9lm1ailb05rq12jf1zm92x7b3vd74u0w5sy96ru97qea8of99lvhaiut061912sy1zvr2xgt3vmo4uae5t7t6s3w7qo18op39m5baj4k06av132i20592xqc3vwb4uk35thl6sdp7qxu8oyv9mf3ajeb05gm12871zax2ww03v1z4tpp5sn36rj47q368o489lkiaijt05q712ht1zkk2x5m3vbk4tzc5swr6rst7qcw8odz9lubaitp060412rp1zuc2xf93vl34u8s5t686s2c7qmh8onl9m3yaj3c069s131e20412xoy3vuq4uie5tfu6sbz7qw58ox89mdiajcu05f9126y1z9p2wuq3v0m4tob5slq6rhu7q1z8o329ljdaiip05p412gt1zjl2x4l3vae4txz5sv86rr77qbb8ocg9lsvaisa05yr12qf1zt52xe53vjy4u7l5t4x6s0y7ql48om99m2oaj22068h1302202r2xnr3vtn4uhe5tev6say7qv38ow59mchajbu05ea125w1z8l2wtl3uzg4tn55skj6rgj7q0m8o1n9lhxaihb05nt12fi1zia2x3a3v954twu5su96rqd7qai8obl9lrxairb05xq12pc1zs02xcy3viq4u6e5t3u6s007qk98olf9m1saj15067i12z2201o2xml3vse4ug25tdh6s9o7qty8ov49mbhajat05d5124p1z7c2wsa3uy64tlw5sjd6rfj7pzs8o0z9lheaigs05n612eq1zhc2x263v7w4tvi5ssu6row7q948oad9lqwaiqf05wx12oi1zr22xbu3vhh4u515t2e6ryj7qit8ok39m0laj02066j12y4200p2xlj3vr74uet5tc86s8f7qsq8oty9madaj9t05ca123x1z6k2wrf3ux44tkn5shw6rdx7py48nzb9lfraif805lr12df1zg52x113v6r4tua5srk6rnl7q7s8o919lpkaip305vk12n51zpq2xak3vga4u3u5t166rx97qhh8oir9lzaaiys065912wt1zzd2xk63vpv4udg5tas6s6w7qr38osa9m8qaj8605an12291z4v2wpq3uvi4tj55sgk6rcq7pwx8ny49lejaidz05kg12c41zeq2wzk3v574tsp5sq06rm47q6c8o7l9lo3ainl05u212lp1zoa2x923veo4u265szi6rvo7qg08ohc9lxuaix9063n12v51zxp2xij3vo84ubv5t9a6s5j7qpx8or89m7raj76059k12121z3k2wod3uu34thn5sey6rb17pvb8nwn9ld7aicq05j712ar1zda2wy13v3n4tr75soj6rkp7q508o6d9ln0aimm05t412km1zn22x7p3vd94u0s5sy66ruf7qeu8og99lwwaiwh063012uk1zx02xhn3vn44uak5t7w6s437qoh8opu9m6faj5y058g12021z2m2wnd3usy4tgf5sdr6r9y7puc8nvq9lccaibw05ie12a11zcl2wxc3v2v4tq95sng6rji7q3u8o5a9llzailn05s712js1zmb2x6z3vch4tzv5sx36rt67qdj8oey9lvnaiv9061r12tb1zvs2xgi3vm44u9n5t706s377qnk8oox9m5jaj54057m11z71z1q2wmg3us14tfh5scr6r8t7pt28nud9layaiak05h4128s1zbd2ww33v1l4tp15smb6rig7q2r8o459lkraikc05qu12ie1zkw2x5k3vb34tyj5svw6rs57qcl8oe19luoaiu8060o12s61zum2xf93vks4u885t5j6s1q7qm58onk9m47aj3q056511xn1z032wks3uqd4tdv5sb86r7f7pru8ntb9la0ai9l05g3127l1z9z2wuk3v014tnf5skp6rgv7q1a8o2s9ljkaija05pu12hd1zjr2x493v9l4twx5su66rqd7qau8occ9lt3aisq05za12qt1zt72xdr3vj64u6k5t3x6s077qkq8om89m2yaj2k055211wm1yz22wjp3up44tcg5s9n6r5r7pq58nrm9l8dai8105el12671z8p2wtb3uyq4tm15sj76rfb7pzq8o199li3aihs05oc12fu1zi72x2r3v864tvj5ssu6rp27q9k8ob49lrxairn05y612po1zs02xcj3vhy4u5c5t2m6rys7qj78oko9m1eaj12053m11v71yxm2wi73unm4tb15s8c6r4k7pp08nqi9l78ai6w05dg12511z7h2ws03uxd4tko5shx6re57pyn8o079lh0aigq05na12eu1zh92x1r3v734tuc5srk6rns7q8c8o9y9lqqaiqd05wu12ob1zqo2xb83vgn4u415t1d6rxo7qi98ojx9m0qaj0e052v11ua1ywn2wh63uml4t9y5s776r3c7pnt8npf9l6aai6205cn12451z6h2wqy3uw94tjj5sgr6rcy7pxf8nz29lfzaift05me12dw1zg52x0j3v5s4tt25sqe6rmp7q7c8o909lpwaipp05wa12nt1zq42xai3vfr4u305t086rwg7qgz8oim9lzfaiz5051q11ta1yvp2wg73uli4t8q5s5x6r257pmo8nob9l57ai4y05bi12321z5f2wpw3uv64tie5sfj6rbp7pw88nxx9levaieq05lc12cv1zf62wzl3v4t4ts05sp56rlb7q5u8o7h9lodaio505uq12m71zoi2x8x3ve84u1j5syu6rv37qfn8oha9ly5aixw050h11rz1yub2wer3uk24t7b5s4k6r0q7pl78nmt9l3nai3f05a2121m1z3y2woe3utm4tgs5sdz6ra67puq8nwe9ldaaid105jl12b11zdb2wxo3v2w4tq55snf6rjs7q4i8o6b9ln9ain005ti12kw1zn42x7h3vcp4tzy5sx76rtg7qe38ofu9lwraiwj04z111qg1ysp2wd23uia4t5j5s2r6qz17pjn8nlf9l2gai2a058w120c1z2j2wmt3ury4tf45scb6r8l7pt98nv39lc6aic505it12ab1zci2wwp3v1r4tou5slz6ri97q2x8o4q9llrailm05s912jr1zm02x6a3vbe4tyj5svr6rs27qcs8oem9lvnaivh04y311pl1yrw2wca3uhg4t4k5s1o6qxu7pig8nk89l1aai17057v11zf1z1q2wm33ur94teb5sbd6r7i7ps28ntv9layaiaw05hk12901zb82wvi3v0n4tnt5sl16rhb7q208o3u9lkxaiku05rh12ix1zl42x5f3vak4txs5sv06rr97qbt8odj9luiaiud04x111oj1yqt2wb53ugb4t3h5s0o6qwx7phj8nja9l08ai03056r11y91z0j2wkt3upw4td05sa76r6i7pr88nt29la4aia005gn12841zab2wuk3uzn4tmq5sjv6rg67q0w8o2r9ljsaijm05q512hj1zjp2x3y3v934tw95sth6rpu7qam8ocj9ltmaitg04vz11nc1ypg2w9q3uev4t205rz76qvg7pg58ni19kz5ahz4055s11x81yzc2wji3uoj4tbk5s8p6r4y7ppn8nrj9l8pai8p05fd126s1z8u2wsw3uxu4tkv5si36reh7pzc8o1c9liiaiig05p412gj1zin2x2r3v7q4tur5srx6ro87q908oaw9ls1airy04um11m31yoa2w8i3udi4t0h5rxj6qts7pei8ngf9kxmahxl054911vq1yxv2wi13umz4t9y5s706r3a7po18nq29l7bai7e05e4125k1z7o2wrt3uwr4tjq5sgt6rd17pxr8nzp9lgwaigw05nl12f01zh42x193v694tta5sqg6rmr7q7i8o9f9lqlaiqk04t911kp1ymv2w713uc24sz35rw86qsi7pd88nf49kwaahwa053011uj1ywq2wgw3ulu4t8t5s5v6r247pmv8not9l60ai5z05cm12411z642wq83uv64ti65sfd6rbs7pwp8nyr9lg0aify05mj12dw1zfy2x023v524ts55spc6rlp7q6i8o8j9lpraipq04sc11jq1yls2w5w3uav4sxx5rv16qrc7pc58ne59kvfahvh052611tl1yvl2wfl3ukf4t7d5s4i6r0w7pls8nnw9l58ai5e05c5123l1z5m2wpl3uud4th95sed6raq7pvm8nxo9leyaiez05lp12d41zf72wz83v424tqz5so26rkf7q5b8o7e9looaiop04rd11it1ykw2w503u9x4swu5rtv6qq47pay8nd19kudahuh051811so1yus2weu3ujp4t6l5s3k6qzr7pkj8nml9l3yai4205as12251z452wo53usz4tfw5sd06r9c7pu88nwd9ldpaidt05kj12bw1zdw2wxv3v2q4tpq5smv6rj87q418o619lnbaind04q311hj1yjl2w3m3u8h4sve5rsh6qor7p9l8nbl9ksuahsx04zn11r31yt52wd33uhv4t4p5s1r6qy57pj38nl99l2nai2r059g120u1z2u2wmt3urk4tef5sbi6r7v7pst8nuz9lccaice05j112ac1zcb2wwa3v134to05sl36rhg7q2e8o4l9llzaim204oq11g21yi02w1y3u6r4stn5rqq6qn17p7y8na49krkahrs04yl11q01yry2wbu3ugk4t3d5s0e6qwp7phl8njq9l17ai1e058711zl1z1i2wlc3upz4tcr5s9u6r697pra8ntj9lazaib505hw129a1zb92wv63uzw4tmq5sjt6rg77q158o3c9lkqaikv04nm11f11yh32w123u5u4ssn5rpn6qlw7p6s8n8y9kqeahql04xc11or1yqq2wan3ufb4t235rz36qve7pgd8nio9l07ai0g057911ym1z0k2wkf3up54tby5s906r5d7pqc8nsj9l9zaia505gw128a1za82wu43uyu4tlp5sir6rf57q038o299ljoaijt04mk11dy1yfx2vzt3u4j4srd5rof6qks7p5r8n7y9kpeahpl04wd11ns1yps2w9p3ued4t155ry66quj7pfi8nhr9kz8ahze056311xe1yza2wj33unr4tai5s7l6r417pp58nri9l90ai9605fu12731z8x2wsq3uxf4tka5she6rdu7pyw8o179liqaiiy04ln11cz1yeu2vyn3u3b4sq45rn56qji7p4h8n6r9kobahol04ve11mr1yok2w883ucq4sze5rwe6qst7pdw8nga9kxxahya055511wj1yyc2wi13umj4t965s676r2n7pnr8nq49l7oai7x05ep12631z7z2wrq3uwa4tiy5sfw6rc97pxb8nzo9lh8aihh04k911bm1ydj2vxd3u1x4sol5rlh6qhs7p2s8n559kmsahn504tz11le1ynb2w743ubp4syc5rv96qrj7pch8net9kwgahwt053m11uy1yws2wgi3ul14t7q5s4p6r137pm48noh9l63ai6e05d7124j1z6d2wq33uuo4thg5sei6rax7pvy8ny99lfraig104iu11a91yc62vvy3u0k4sna5rka6qgo7p1o8n3y9klhahlq04sj11jw1ylr2w5h3u9y4swl5rtj6qpz7pb58ndl9kv9ahvk052b11tm1yvf2wf43ujn4t6c5s3d6qzv7pl28nnj9l56ai5f05c4123d1z542wou3ute4tg45sd56r9l7puq8nx69leuaif504hw11961yaw2vuk3tz24slp5rip6qf47p088n2q9kkhahkx04rt11j51ykw2w4i3u8x4svj5rsi6qox7pa28ncj9kuaahup051k11sw1yum2we63uij4t535s216qyi7pjr8nma9l40ai4e05b8122k1z4c2wny3usd4tez5sby6r8d7ptj8nw19ldraie404gy118c1ya62vtw3tyd4skz5rhv6qe77oza8n1q9kjgahjv04qr11i41yjw2w3i3u7v4sue5rr96qnl7p8q8nba9kt3ahtk050h11rt1ytj2wd43uhi4t445s126qxi7pio8nl59l2vai3905a4121g1z372wmu3ur94tdw5sav6r7a7pse8nuu9lchaicu04fo11711y8u2vsh3twv4sje5rgb6qcp7oxu8n0b9ki1ahig04pb11gp1yii2w253u6j4st25rpz6qmf7p7m8na59krwahs904z111qb1ys02wbk3ufy4t2i5rzg6qvx7ph68njs9l1kai1x058p11zw1z1k2wl33upi4tc45s946r5l7pqt8ntd9lb6aibl04ef115o1y7d2vqx3tvc4shx5rew6qbc7owi8mz19kguahhc04o811fj1yh62w0l3u4t4sr85ro46qkl7p5v8n8j9kqeahqx04xu11p61yqt2wa93ueh4t0x5rxv6que7pfq8nie9l07ai0n057i11yt1z0i2wk13uod4tau5s7r6r477ppg8ns39l9xaiad04d7114i1y672vpr3tu14sgg5rd96q9m7ouu8mxh9kffahfz04mw11e81yfx2vzf3u3q4sq75rn26qjh7p4p8n7c9kpaahpu04wq11o01ypm2w923udb4szt5rwq6qt67peg8nh39kyyahzh056d11xn1yza2wiq3umz4t9i5s6g6r2x7po68nqs9l8mai9404c0113d1y542von3tsy4sfg5rcd6q8u7ou38mwo9keiahf004lx11d81yew2vyb3u2i4sow5rlq6qi77p3k8n6b9ko9ahos04vn11mw1yoi2w7x3uc44syk5rvi6qs17pdg8ng79ky5ahyn055g11wn1yy82who3uly4t8h5s5f6r1w7pn88npx9l7wai8f04ba112j1y432vnh3trn4se15rav6q7a7osk8mvb9kdbahdz04kz11cb1ydw2vx83u1c4snp5rkk6qh27p2e8n569kn6ahns04uq11m01ynl2w6x3ub04sxd5ru76qqp7pc38nev9kwuahxe054a11vl1yx72wgk3ukp4t725s3w6r0c7pln8noe9l6dai6y049v11161y2u2vmb3tqj4scx5r9r6q657orf8mu59kc4ahcr04jp11b01yck2vvw3u004smb5rj36qfh7p0t8n3l9klnahmb04ta11kk1ym32w5d3u9h4svu5rsq6qp97pam8ndd9kvdahvx052u11u31yvo2wf13uj74t5n5s2k6qz37pkf8nn59l52ai5m048i10zs1y1e2vkr3tou4sb55r7x6q4e7opr8msj9kajahb604i3119e1yaz2vua3tyd4skp5rhj6qe27ozi8n2e9kkgahl104rw11j21ykj2w3t3u7x4sua5rr66qnq7p978nc49ku7ahut051o11su1yua2wdi3uhl4t3y5s0u6qxc7pir8nlm9l3qai4f047d10ym1y032vjd3tnf4s9s5r6o6q377ool8mrg9k9kahab04hc118n1ya32vt93tx64sjd5rg56qcn7oy58n129kj8ahk004r111ic1yjt2w2z3u6w4st35rpw6qmg7p7z8nax9kt2ahtq050o11ry1yti2wct3ugv4t355rzy6qwg7phw8nks9l2xai3l046k10xu1xze2vio3tmp4s8w5r5k6q1x7ona8mq69k8dah9504g7117i1y912vsa3twa4sij5rfa6qbq7ox58n029ki9ahiz04pz11h81yio2w1w3u5x4ss85rp26qll7p718n9w9ks1ahsp04zo11qx1yse2wbl3ufl4t1w5ryp6qv87pgm8njg9l1jai27045610wg1xy02vha3tlb4s7m5r4g6q107omg8mpc9k7fah8404f2116a1y7r2vqx3tuv4sh25rdu6qad7ovx8myx9kh5ahhu04or11fw1yha2w0f3u4b4sqj5rnd6qjy7p5j8n8l9kqsahrh04yd11ph1yqu2wa03ue04t0b5rx76qts7pfc8nic9l0kai1b044910vf1xws2vfu3tjp4s5u5r2l6pz27okk8mnk9k5uah6p04ds11511y6f2vpg3tt84sfb5rc26q8n7ou88mxb9kfmahgf04nf11eo1yg22vz43u2x4sp15rlt6qie7p408n739kpdahq504x411oc1ypq2w8u3uco4sys5rvh6qry7pdg8ngh9kyrahzl042m10tv1xvc2vei3tie4s4k5r1a6pxr7oj98mma9k4lah5g04cj113s1y552vo73ts04se45rau6q7b7osu8mvx9ke9ahf504m811dh1yet2vxu3u1m4snq5rkh6qh27p2m8n5n9knxahoq04vr11n01yof2w7i3ube4sxm5ruf6qr17pcl8nfm9kxuahym041n10sw1xuc2vdg3th94s3c5r016pwi7oi28ml49k3eah4904ba112k1y3z2vn23tqu4scx5r9m6q667ort8muz9kdcahe504l411c81ydk2vwm3u0h4smn5rjg6qg37p1r8n4x9knaaho404v211m61yng2w6g3uaa4swf5rt76qpq7pba8ned9kwrahxn040p10rw1xt82vc83tg04s245qyw6pvh7oh38mk89k2lah3j04an111v1y352vm23tpp4sbq5r8g6q517oqq8mtx9kccahda04kd11bl1ycw2vvt3tzg4sle5ri36qeo7p0d8n3k9klyahmt04tu11l11ymd2w5e3u954sv85rry6qoj7pa78ndd9kvsahwo03zp10qw1xs82vb83tey4s0y5qxj6ptz7ofj8mip9k16ah26049a110j1y1u2vkr3tof4sad5r706q3i7op58msc9katahbr04it119z1yb92vu53txv4sjy5rgq6qdc7oz08n269kklahlh04sj11jq1yl12w3y3u7n4sto5rqd6qmw7p8h8nbl9ktyahuu051x11t61yuj2wdi3uh74t375rzx6qwi7pi68nld9l3sai4p",
        // 한국 음력 월표. 연도별 [정월 초하루 율리우스일, 윤달(없으면 0), 달 크기 비트(i번째 달이 30일이면 1)]
        LUNAR_FIRST: 1899,
        LUNAR_LAST: 2100,
        LUNAR_KASI_LAST_JDN: 2470172,
        LUNAR: [[2414696, 0, 2773], [2415051, 8, 5842], [2415435, 0, 1874], [2415789, 0, 3749], [2416144, 5, 5706], [2416527, 0, 1611], [2416881, 0, 2715], [2417236, 4, 5462], [2417620, 0, 1386], [2417974, 0, 2905], [2418329, 2, 5970], [2418713, 0, 1874], [2419067, 6, 6949], [2419451, 0, 2853], [2419805, 0, 2635], [2420159, 5, 4763], [2420543, 0, 2733], [2420898, 0, 1386], [2421252, 2, 2921], [2421636, 0, 2985], [2421991, 7, 6994], [2422375, 0, 3474], [2422729, 0, 3365], [2423083, 5, 6733], [2423467, 0, 2390], [2423821, 0, 693], [2424175, 4, 5549], [2424560, 0, 1748], [2424914, 0, 3497], [2425269, 2, 7570], [2425653, 0, 3730], [2426007, 6, 3366], [2426390, 0, 1319], [2426744, 0, 2647], [2427099, 5, 4790], [2427483, 0, 2778], [2427838, 0, 1748], [2428192, 3, 3753], [2428576, 0, 1865], [2428930, 7, 5779], [2429314, 0, 2707], [2429668, 0, 1323], [2430022, 6, 2651], [2430406, 0, 2413], [2430761, 0, 2922], [2431116, 4, 6996], [2431500, 0, 2980], [2431854, 0, 2889], [2432208, 2, 6803], [2432592, 0, 2709], [2432946, 7, 5419], [2433330, 0, 1325], [2433684, 0, 2733], [2434039, 5, 5482], [2434423, 0, 3506], [2434778, 0, 3492], [2435132, 3, 7497], [2435516, 0, 3402], [2435870, 8, 6805], [2436254, 0, 2710], [2436608, 0, 1366], [2436962, 6, 2741], [2437346, 0, 2773], [2437701, 0, 1746], [2438055, 4, 3749], [2438439, 0, 3749], [2438794, 0, 3658], [2439148, 3, 3222], [2439531, 0, 2715], [2439886, 7, 5462], [2440270, 0, 1386], [2440624, 0, 2905], [2440979, 5, 5970], [2441363, 0, 1874], [2441717, 0, 1829], [2442071, 4, 5707], [2442455, 0, 2635], [2442809, 8, 4779], [2443193, 0, 685], [2443547, 0, 1387], [2443902, 6, 2921], [2444286, 0, 3497], [2444641, 0, 3474], [2444995, 4, 6949], [2445379, 0, 3365], [2445733, 10, 6733], [2446117, 0, 2646], [2446471, 0, 694], [2446825, 6, 5549], [2447210, 0, 1748], [2447564, 0, 3497], [2447919, 5, 7570], [2448303, 0, 3730], [2448657, 0, 3366], [2449011, 3, 2646], [2449394, 0, 2647], [2449749, 8, 4790], [2450133, 0, 2906], [2450488, 0, 1748], [2450842, 5, 3785], [2451226, 0, 1865], [2451580, 0, 1683], [2451934, 4, 5415], [2452318, 0, 1323], [2452672, 0, 2651], [2453027, 2, 5466], [2453411, 0, 874], [2453765, 7, 6997], [2454150, 0, 2980], [2454504, 0, 2889], [2454858, 5, 6803], [2455242, 0, 2709], [2455596, 0, 1325], [2455950, 3, 2653], [2456334, 0, 2733], [2456689, 9, 5546], [2457073, 0, 1490], [2457427, 0, 3493], [2457782, 5, 7498], [2458166, 0, 3402], [2458520, 0, 2709], [2458874, 4, 5421], [2459258, 0, 1366], [2459612, 0, 2741], [2459967, 2, 5546], [2460351, 0, 1746], [2460705, 6, 3749], [2461089, 0, 3749], [2461444, 0, 3658], [2461798, 5, 3222], [2462181, 0, 3227], [2462536, 0, 1370], [2462890, 3, 2773], [2463274, 0, 2921], [2463629, 11, 5970], [2464013, 0, 1874], [2464367, 0, 2853], [2464721, 6, 5707], [2465105, 0, 2635], [2465459, 0, 1195], [2465813, 5, 1371], [2466197, 0, 1389], [2466552, 0, 2921], [2466907, 2, 6994], [2467291, 0, 3474], [2467645, 7, 7461], [2468029, 0, 3365], [2468383, 0, 2637], [2468737, 5, 5293], [2469121, 0, 694], [2469475, 0, 1461], [2469830, 3, 3497], [2470214, 0, 3753], [2470569, 8, 7570], [2470953, 0, 3730], [2471307, 0, 3366], [2471661, 6, 2646], [2472044, 0, 2647], [2472399, 0, 1238], [2472753, 4, 1717], [2473137, 0, 1749], [2473492, 0, 3785], [2473847, 3, 3730], [2474230, 0, 1683], [2474584, 7, 5419], [2474968, 0, 1323], [2475322, 0, 2651], [2475677, 5, 5466], [2476061, 0, 1386], [2476415, 0, 2901], [2476770, 4, 5961], [2477154, 0, 2889], [2477508, 8, 6803], [2477892, 0, 2709], [2478246, 0, 1325], [2478600, 6, 2669], [2478984, 0, 2741], [2479339, 0, 1450], [2479693, 4, 2981], [2480077, 0, 3493], [2480432, 0, 3402], [2480786, 3, 6805], [2481170, 0, 3221], [2481524, 7, 5422], [2481908, 0, 1366], [2482262, 0, 2741], [2482617, 5, 5554], [2483001, 0, 1746], [2483355, 0, 3749], [2483710, 4, 7754], [2484094, 0, 1610], [2484447, 8, 3223], [2484831, 0, 3243], [2485186, 0, 1370], [2485540, 6, 2773], [2485924, 0, 2921], [2486279, 0, 1874], [2486633, 4, 3749], [2487017, 0, 2853], [2487371, 0, 1611], [2487725, 3, 5271], [2488109, 0, 1195]]
      };
    }
  });

  // src/engine.js
  var require_engine = __commonJS({
    "src/engine.js"(exports, module) {
      var D = require_data_generated();
      var VERSION = "1.0.0";
      var STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
      var BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
      var STEMS_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
      var BRANCHES_KO = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
      var JIE_NAMES = ["소한", "입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설"];
      var JIE_HANJA = ["小寒", "立春", "驚蟄", "淸明", "立夏", "芒種", "小暑", "立秋", "白露", "寒露", "立冬", "大雪"];
      var RANGE = { birthMin: 1900, birthMax: 2050, dayMin: 1900, dayMax: 2100 };
      var DEFAULT_LONGITUDE = 126.978;
      var KST = 32400;
      function mod(a, n) {
        return (a % n + n) % n;
      }
      function isInt(v) {
        return typeof v === "number" && isFinite(v) && Math.floor(v) === v;
      }
      function roundHalfAway(x) {
        return x < 0 ? -Math.round(-x) : Math.round(x);
      }
      function pad2(n) {
        return n < 10 ? "0" + n : "" + n;
      }
      function pad4(n) {
        var s = "" + n;
        while (s.length < 4) s = "0" + s;
        return s;
      }
      function jdnOf(y, m, d) {
        var a = Math.floor((14 - m) / 12);
        var yy = y + 4800 - a;
        var mm = m + 12 * a - 3;
        return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
      }
      function ymdOf(jdn) {
        var a = jdn + 32044;
        var b = Math.floor((4 * a + 3) / 146097);
        var c = a - Math.floor(146097 * b / 4);
        var d = Math.floor((4 * c + 3) / 1461);
        var e = c - Math.floor(1461 * d / 4);
        var m = Math.floor((5 * e + 2) / 153);
        return {
          year: 100 * b + d - 4800 + Math.floor(m / 10),
          month: m + 3 - 12 * Math.floor(m / 10),
          day: e - Math.floor((153 * m + 2) / 5) + 1
        };
      }
      function daysInMonth(y, m) {
        if (m === 2) return y % 4 === 0 && y % 100 !== 0 || y % 400 === 0 ? 29 : 28;
        return m === 4 || m === 6 || m === 9 || m === 11 ? 30 : 31;
      }
      function isValidSolar(y, m, d) {
        return isInt(y) && isInt(m) && isInt(d) && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
      }
      var JDN_UNIX_EPOCH = 2440588;
      function wallSec(y, m, d, h, mi) {
        return (jdnOf(y, m, d) - JDN_UNIX_EPOCH) * 86400 + h * 3600 + mi * 60;
      }
      function splitSec(sec) {
        var days = Math.floor(sec / 86400);
        var rem = sec - days * 86400;
        var o = ymdOf(days + JDN_UNIX_EPOCH);
        o.hour = Math.floor(rem / 3600);
        o.minute = Math.floor(rem % 3600 / 60);
        o.second = Math.floor(rem % 60);
        o.jdn = days + JDN_UNIX_EPOCH;
        return o;
      }
      function fmtYmdHm(sec) {
        var o = splitSec(sec);
        return pad4(o.year) + "-" + pad2(o.month) + "-" + pad2(o.day) + " " + pad2(o.hour) + ":" + pad2(o.minute);
      }
      function fmtIso(sec) {
        var o = splitSec(sec);
        return pad4(o.year) + "-" + pad2(o.month) + "-" + pad2(o.day) + "T" + pad2(o.hour) + ":" + pad2(o.minute) + ":" + pad2(o.second) + "Z";
      }
      function pillarOfIndex(i60) {
        i60 = mod(i60, 60);
        return { stem: i60 % 10, branch: i60 % 12 };
      }
      function index60(stem, branch) {
        return mod(6 * stem - 5 * branch, 60);
      }
      function dayPillarOfJdn(jdn) {
        return pillarOfIndex(jdn + 49);
      }
      function yearPillarOf(sajuYear) {
        return { stem: mod(sajuYear - 4, 10), branch: mod(sajuYear - 4, 12) };
      }
      function monthPillarOf(yearStem, branch) {
        return { stem: mod(yearStem % 5 * 2 + 2 + mod(branch - 2, 12), 10), branch };
      }
      function hourPillarOf(dayStem, branch) {
        return { stem: mod(dayStem % 5 * 2 + branch, 10), branch };
      }
      var TZ = D.TZ;
      function tzIndexAtUtc(u) {
        var i = TZ.length - 1;
        while (i > 0 && TZ[i][0] > u) i--;
        return i;
      }
      function resolveClock(w) {
        var cands = [];
        var i;
        for (i = 0; i < TZ.length; i++) {
          var u = w - TZ[i][1];
          var end = i + 1 < TZ.length ? TZ[i + 1][0] : Infinity;
          if (u >= TZ[i][0] && u < end) cands.push(i);
        }
        if (cands.length >= 1) return { utc: w - TZ[cands[0]][1], idx: cands[0], ambiguous: cands.length > 1, nonexistent: false };
        var before = 0;
        for (i = 0; i < TZ.length; i++) if (w - TZ[i][1] >= TZ[i][0]) before = i;
        var utc = w - TZ[before][1];
        return { utc, idx: tzIndexAtUtc(utc), ambiguous: false, nonexistent: true };
      }
      function clockInfo(idx) {
        var off = TZ[idx][1], dst = TZ[idx][2] === 1;
        var stdOff = off - (dst ? 3600 : 0);
        return {
          utcOffsetMin: Math.round(off / 60 * 100) / 100,
          stdMeridian: Math.round(stdOff / 240 * 1e4) / 1e4,
          dst,
          _offsetSec: off,
          _stdOffsetSec: stdOff
        };
      }
      function equationOfTimeMinutes(utcSec) {
        var T = (utcSec / 86400 + 24405875e-1 - 2451545) / 36525;
        var rad = Math.PI / 180;
        var L0 = (280.46646 + 36000.76983 * T + 3032e-7 * T * T) * rad;
        var M = (357.52911 + 35999.05029 * T - 1537e-7 * T * T) * rad;
        var e = 0.016708634 - 42037e-9 * T - 1267e-10 * T * T;
        var eps = (23.439291 - 0.0130042 * T - 16e-8 * T * T) * rad;
        var y = Math.tan(eps / 2);
        y = y * y;
        var E = y * Math.sin(2 * L0) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * L0) - 0.5 * y * y * Math.sin(4 * L0) - 1.25 * e * e * Math.sin(2 * M);
        return E / rad * 4;
      }
      var JIE = [];
      (function() {
        var n = (D.JIE_LAST - D.JIE_FIRST + 1) * 12;
        for (var g = 0; g < n; g++) {
          var y = D.JIE_FIRST + Math.floor(g / 12);
          var y0 = (jdnOf(y, 1, 1) - JDN_UNIX_EPOCH) * 86400;
          JIE.push(y0 + parseInt(D.JIE.substr(g * 4, 4), 36) * 60);
        }
      })();
      function jieIndexAt(u) {
        var lo = 0, hi = JIE.length - 1;
        if (u < JIE[0]) return -1;
        while (lo < hi) {
          var mid = lo + hi + 1 >> 1;
          if (JIE[mid] <= u) lo = mid;
          else hi = mid - 1;
        }
        return lo;
      }
      function jieInfo(g) {
        var k = g % 12;
        var u = JIE[g];
        var c = TZ[tzIndexAtUtc(u)];
        return {
          name: JIE_NAMES[k],
          hanja: JIE_HANJA[k],
          at: fmtYmdHm(u + KST),
          // 고정 UTC+9 (KASI 표기와 같은 기준)
          atClock: fmtYmdHm(u + c[1]),
          // 그때 한국 법정 시계(서머타임·127.5도 표준시 반영)
          utc: fmtIso(u)
        };
      }
      function pillarsOfJie(g) {
        var k = g % 12;
        var calYear = D.JIE_FIRST + Math.floor(g / 12);
        var sajuYear = k >= 1 ? calYear : calYear - 1;
        var yp = yearPillarOf(sajuYear);
        return { sajuYear, year: yp, month: monthPillarOf(yp.stem, (k + 1) % 12) };
      }
      var LUNAR = D.LUNAR;
      function lunarMonthsOf(entry) {
        var n = entry[1] ? 13 : 12, out = [], start = entry[0];
        for (var i = 0; i < n; i++) {
          var len = entry[2] >> i & 1 ? 30 : 29;
          var leap = entry[1] > 0 && i === entry[1];
          var num = entry[1] > 0 && i >= entry[1] ? i : i + 1;
          out.push({ month: num, leap, start, len });
          start += len;
        }
        return out;
      }
      var LUNAR_END_JDN = (function() {
        var ms = lunarMonthsOf(LUNAR[LUNAR.length - 1]);
        var last = ms[ms.length - 1];
        return last.start + last.len;
      })();
      function solarJdnToLunar(jdn) {
        if (jdn < LUNAR[0][0] || jdn >= LUNAR_END_JDN) return null;
        var lo = 0, hi = LUNAR.length - 1;
        while (lo < hi) {
          var mid = lo + hi + 1 >> 1;
          if (LUNAR[mid][0] <= jdn) lo = mid;
          else hi = mid - 1;
        }
        var ms = lunarMonthsOf(LUNAR[lo]);
        for (var i = 0; i < ms.length; i++) {
          if (jdn < ms[i].start + ms[i].len) {
            var r = { year: D.LUNAR_FIRST + lo, month: ms[i].month, day: jdn - ms[i].start + 1, leap: ms[i].leap };
            if (jdn > D.LUNAR_KASI_LAST_JDN) r.approx = true;
            return r;
          }
        }
        return null;
      }
      function lunarToSolarJdn(y, m, d, leap) {
        if (!isInt(y) || !isInt(m) || !isInt(d) || m < 1 || m > 12 || d < 1 || d > 30) return { error: "INVALID_DATE" };
        if (y < D.LUNAR_FIRST || y > D.LUNAR_LAST) return { error: "OUT_OF_RANGE" };
        var entry = LUNAR[y - D.LUNAR_FIRST];
        if (leap && entry[1] !== m) return { error: "INVALID_LEAP_MONTH" };
        var ms = lunarMonthsOf(entry);
        for (var i = 0; i < ms.length; i++) {
          if (ms[i].month === m && ms[i].leap === !!leap) {
            if (d > ms[i].len) return { error: "INVALID_DATE" };
            return { jdn: ms[i].start + d - 1 };
          }
        }
        return { error: "INVALID_DATE" };
      }
      function inDayRange(y) {
        return isInt(y) && y >= RANGE.dayMin && y <= RANGE.dayMax;
      }
      function solarToLunar(y, m, d) {
        if (!isValidSolar(y, m, d) || !inDayRange(y)) return null;
        return solarJdnToLunar(jdnOf(y, m, d));
      }
      function lunarToSolar(y, m, d, leap) {
        var r = lunarToSolarJdn(y, m, d, !!leap);
        if (r.error) return null;
        var s = ymdOf(r.jdn);
        if (!inDayRange(s.year)) return null;
        return s;
      }
      function dayInfo(y, m, d) {
        if (!isValidSolar(y, m, d) || !inDayRange(y)) return null;
        var jdn = jdnOf(y, m, d);
        var p = dayPillarOfJdn(jdn);
        return { stem: p.stem, branch: p.branch, weekday: mod(jdn + 1, 7), lunar: solarJdnToLunar(jdn) };
      }
      function yearPillar(year) {
        if (!isInt(year)) return null;
        return yearPillarOf(year);
      }
      function monthPillars(year) {
        if (!inDayRange(year)) return null;
        var out = [];
        var g0 = (year - D.JIE_FIRST) * 12 + 1;
        for (var i = 0; i < 12; i++) {
          var g = g0 + i;
          var p = pillarsOfJie(g);
          out.push({
            stem: p.month.stem,
            branch: p.month.branch,
            termName: JIE_NAMES[g % 12],
            termHanja: JIE_HANJA[g % 12],
            start: fmtYmdHm(JIE[g] + KST),
            end: fmtYmdHm(JIE[g + 1] + KST)
          });
        }
        return out;
      }
      function fail(code, message) {
        return { ok: false, error: { code, message } };
      }
      function compute(input) {
        if (!input || typeof input !== "object") return fail("INVALID_INPUT", "입력 객체가 필요합니다.");
        var calendar = input.calendar == null ? "solar" : input.calendar;
        if (calendar !== "solar" && calendar !== "lunar") return fail("INVALID_INPUT", "calendar 는 'solar' 또는 'lunar' 여야 합니다.");
        var ziMode = input.ziMode == null ? "whole" : input.ziMode;
        if (ziMode !== "whole" && ziMode !== "split") return fail("INVALID_INPUT", "ziMode 는 'whole' 또는 'split' 이어야 합니다.");
        var gender = input.gender == null ? null : String(input.gender).toUpperCase();
        if (gender !== null && gender !== "M" && gender !== "F") return fail("INVALID_INPUT", "gender 는 'M' 또는 'F' 여야 합니다.");
        var longitude = input.longitude == null ? DEFAULT_LONGITUDE : input.longitude;
        if (typeof longitude !== "number" || !isFinite(longitude) || longitude < -180 || longitude > 180) {
          return fail("INVALID_INPUT", "longitude 는 -180~180 사이의 숫자(동경 +)여야 합니다.");
        }
        var useTST = input.useTrueSolarTime == null ? true : !!input.useTrueSolarTime;
        var useEoT = !!input.useEquationOfTime;
        var timeKnown = input.hour != null && input.minute != null;
        if (timeKnown) {
          if (!isInt(input.hour) || input.hour < 0 || input.hour > 23) return fail("INVALID_INPUT", "hour 는 0~23 의 정수여야 합니다.");
          if (!isInt(input.minute) || input.minute < 0 || input.minute > 59) return fail("INVALID_INPUT", "minute 는 0~59 의 정수여야 합니다.");
        }
        if (!isInt(input.year) || !isInt(input.month) || !isInt(input.day)) return fail("INVALID_INPUT", "year, month, day 는 정수여야 합니다.");
        var sy, sm, sd;
        if (calendar === "lunar") {
          var conv = lunarToSolarJdn(input.year, input.month, input.day, !!input.leapMonth);
          if (conv.error === "OUT_OF_RANGE") return fail("OUT_OF_RANGE", "지원 범위(출생 " + RANGE.birthMin + "~" + RANGE.birthMax + "년)를 벗어났습니다.");
          if (conv.error === "INVALID_LEAP_MONTH") return fail("INVALID_LEAP_MONTH", "음력 " + input.year + "년에는 윤" + input.month + "월이 없습니다.");
          if (conv.error) return fail("INVALID_DATE", "없는 음력 날짜입니다: " + input.year + "년 " + (input.leapMonth ? "윤" : "") + input.month + "월 " + input.day + "일");
          var s0 = ymdOf(conv.jdn);
          sy = s0.year;
          sm = s0.month;
          sd = s0.day;
        } else {
          if (!isValidSolar(input.year, input.month, input.day)) return fail("INVALID_DATE", "없는 양력 날짜입니다: " + input.year + "-" + input.month + "-" + input.day);
          sy = input.year;
          sm = input.month;
          sd = input.day;
        }
        if (sy < RANGE.birthMin || sy > RANGE.birthMax) return fail("OUT_OF_RANGE", "지원 범위(출생 " + RANGE.birthMin + "~" + RANGE.birthMax + "년)를 벗어났습니다.");
        var warnings = [];
        function warn(code, message) {
          warnings.push({ code, message });
        }
        var birthJdn = jdnOf(sy, sm, sd);
        var hour = timeKnown ? input.hour : 12;
        var minute = timeKnown ? input.minute : 0;
        var w = wallSec(sy, sm, sd, hour, minute);
        var rc = resolveClock(w);
        var utc = rc.utc;
        var ci = clockInfo(rc.idx);
        if (!timeKnown) warn("TIME_UNKNOWN", "태어난 시각을 몰라 연·월·일주를 그날 정오(12:00) 기준으로 계산했습니다. 시주는 없습니다.");
        if (timeKnown && rc.nonexistent) warn("NONEXISTENT_TIME", "입력한 시각은 그날 시계를 앞으로 돌려 존재하지 않는 시각입니다. 전환 전 시계가 계속 간 것으로 보고 계산했습니다.");
        if (timeKnown && rc.ambiguous) warn("AMBIGUOUS_TIME", "입력한 시각은 그날 시계를 뒤로 돌려 두 번 있었던 시각입니다. 앞의 것(먼저 지나간 시각)으로 계산했습니다.");
        if (ci.dst) warn("DST_APPLIED", "서머타임(일광절약시간) 실시 기간입니다. 시계 시각에서 1시간을 빼 표준시로 고친 뒤 계산했습니다.");
        if (ci._stdOffsetSec === 30600) warn("STD_MERIDIAN_127_5", "동경 127.5도 표준시(UTC+8:30) 사용 기간입니다. 경도 보정과 절입 비교에 이 표준시를 적용했습니다.");
        if (ci._stdOffsetSec !== 30600 && ci._stdOffsetSec !== 32400) warn("LMT_PERIOD", "1908년 4월 이전은 표준시가 없던 때라 서울 지방평균시(UTC+8:27:52, tz database 기준)로 계산했습니다.");
        var g = jieIndexAt(utc);
        var pj = pillarsOfJie(g);
        var term = { prev: jieInfo(g), next: jieInfo(g + 1) };
        var corrected = null, hourPillar = null, dayJdn = birthJdn;
        if (timeKnown) {
          var lonMin = useTST ? 4 * (longitude - ci._stdOffsetSec / 240) : 0;
          var eotMin = useTST && useEoT ? equationOfTimeMinutes(utc) : 0;
          var corrSec = utc + ci._stdOffsetSec + roundHalfAway(lonMin + eotMin) * 60;
          corrSec = Math.round(corrSec / 60) * 60;
          var c = splitSec(corrSec);
          var deltaMin = Math.round((corrSec - w) / 60);
          corrected = { year: c.year, month: c.month, day: c.day, hour: c.hour, minute: c.minute, deltaMin };
          var cm = c.hour * 60 + c.minute;
          var hourBranch = Math.floor((c.hour + 1) / 2) % 12;
          var lateZi = c.hour === 23;
          dayJdn = c.jdn + (lateZi && ziMode === "whole" ? 1 : 0);
          var stemDayJdn = c.jdn + (lateZi ? 1 : 0);
          hourPillar = hourPillarOf(dayPillarOfJdn(stemDayJdn).stem, hourBranch);
          var r = mod(cm - 60, 120);
          if (r <= 10 || r >= 110) {
            var bIdx = r <= 10 ? hourBranch : (hourBranch + 1) % 12;
            warn("NEAR_HOUR_BOUNDARY", "보정 시각 " + pad2(c.hour) + ":" + pad2(c.minute) + " 은 " + BRANCHES[mod(bIdx - 1, 12)] + "시와 " + BRANCHES[bIdx] + "시의 경계에서 10분 이내입니다. 출생 시각이나 출생지에 몇 분 오차가 있으면 시주가 달라질 수 있습니다.");
          }
          var nearDay = ziMode === "whole" ? cm >= 1370 && cm <= 1390 : cm <= 10 || cm >= 1430;
          if (nearDay) warn("NEAR_DAY_BOUNDARY", "보정 시각이 일주가 바뀌는 경계(" + (ziMode === "whole" ? "23:00" : "00:00") + ")에서 10분 이내입니다. 일주가 달라질 수 있습니다.");
          if (deltaMin !== 0 && c.jdn !== birthJdn) {
            warn("CORRECTED_DATE_SHIFT", "보정 시각의 날짜(" + pad4(c.year) + "-" + pad2(c.month) + "-" + pad2(c.day) + ")가 시계 날짜와 다릅니다. 일주는 보정 시각 기준입니다.");
          }
        }
        if (timeKnown) {
          var dPrev = utc - JIE[g], dNext = JIE[g + 1] - utc;
          if (dPrev <= 7200) warn("NEAR_TERM", term.prev.name + " 절입(" + term.prev.atClock + ", 당시 시계) 뒤 " + Math.round(dPrev / 60) + "분에 태어났습니다. 출생 시각에 오차가 있으면 월주" + (g % 12 === 1 ? "·연주" : "") + "가 달라질 수 있습니다.");
          if (dNext <= 7200) warn("NEAR_TERM", term.next.name + " 절입(" + term.next.atClock + ", 당시 시계) " + Math.round(dNext / 60) + "분 전에 태어났습니다. 출생 시각에 오차가 있으면 월주" + ((g + 1) % 12 === 1 ? "·연주" : "") + "가 달라질 수 있습니다.");
        } else {
          var dayStart = resolveClock(wallSec(sy, sm, sd, 0, 0)).utc;
          var dayEnd = resolveClock(wallSec(sy, sm, sd, 0, 0) + 86400).utc;
          var gg = [g, g + 1];
          for (var q = 0; q < gg.length; q++) {
            var tj = JIE[gg[q]];
            if (tj >= dayStart && tj < dayEnd) {
              var ji = jieInfo(gg[q]);
              var alt = pillarsOfJie(tj <= utc ? gg[q] - 1 : gg[q]);
              warn("TERM_ON_BIRTH_DAY", "이날 " + ji.atClock.slice(11) + "(당시 시계)에 " + ji.name + "이 듭니다. 정오 기준으로 계산했으므로, 실제 출생이 절입 " + (tj <= utc ? "전" : "후") + "이면 월주" + (gg[q] % 12 === 1 ? "·연주" : "") + "가 " + (gg[q] % 12 === 1 ? STEMS[alt.year.stem] + BRANCHES[alt.year.branch] + "년 " : "") + STEMS[alt.month.stem] + BRANCHES[alt.month.branch] + "월로 바뀝니다.");
            }
          }
        }
        var dayPillar = dayPillarOfJdn(dayJdn);
        var daeun = null;
        if (gender === null) {
          warn("GENDER_MISSING", "성별이 없어 대운을 계산하지 않았습니다.");
        } else {
          var yang = pj.year.stem % 2 === 0;
          var forward = yang && gender === "M" || !yang && gender === "F";
          var diffSec = forward ? JIE[g + 1] - utc : utc - JIE[g];
          var years = diffSec / 86400 / 3;
          var startAge = Math.round(years * 10) / 10;
          var startAgeRounded = Math.max(1, Math.round(years));
          var mi60 = index60(pj.month.stem, pj.month.branch);
          var list = [];
          for (var n = 0; n < 10; n++) {
            var p = pillarOfIndex(mi60 + (forward ? n + 1 : -(n + 1)));
            var age = startAgeRounded + 10 * n;
            list.push({ age, year: sy + age, stem: p.stem, branch: p.branch });
          }
          daeun = { forward, startAge, startAgeRounded, list };
          if (!timeKnown) daeun.approx = true;
        }
        return {
          ok: true,
          solar: { year: sy, month: sm, day: sd, hour: timeKnown ? hour : null, minute: timeKnown ? minute : null },
          lunar: stripApprox(solarJdnToLunar(birthJdn)),
          clock: { utcOffsetMin: ci.utcOffsetMin, stdMeridian: ci.stdMeridian, dst: ci.dst },
          utc: timeKnown ? fmtIso(utc) : null,
          corrected,
          pillars: { year: pj.year, month: pj.month, day: dayPillar, hour: hourPillar },
          term,
          daeun,
          warnings
        };
      }
      function stripApprox(l) {
        return l ? { year: l.year, month: l.month, day: l.day, leap: l.leap } : null;
      }
      module.exports = {
        version: VERSION,
        range: RANGE,
        compute,
        dayInfo,
        solarToLunar,
        lunarToSolar,
        monthPillars,
        yearPillar,
        // 표기용 상수(계약의 index 순서와 같음)
        STEMS,
        BRANCHES,
        STEMS_KO,
        BRANCHES_KO,
        // 시험·진단용(계약 밖, 바뀔 수 있음)
        _internal: {
          equationOfTimeMinutes,
          resolveClock,
          jieUtcSeconds: JIE,
          jieFirstYear: D.JIE_FIRST,
          tz: TZ
        }
      };
    }
  });
  return require_engine();
})();
(function (root) {
  if (typeof module === 'object' && module && module.exports) { module.exports = SajuEngine; }
  if (root) { root.SajuEngine = SajuEngine; }
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : null);
