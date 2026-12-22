import re,sys
# compact rows: segments separated by '|', two avartanams separated by '||'
T={}
def add(no,name,tala,pdf,rows):T[no]=(name,tala,pdf,rows)
add(1,'Mani','DHRUVA_TISRA','70',"""SRG|SG|RGM|GMP
RGM|RM|GMP|MPD
GMP|GP|MPD|PDN
MPD|MD|PDN|DNS'
S'ND|S'D|NDP|DPM
NDP|NP|DPM|PMG
DPM|DM|PMG|MGR
PMG|PG|MGR|GRS""")
add(2,'Sama','DHRUVA_CHATHURASRA','70-71',"""SRGM|GR|SRGR|SRGM
RGMP|MG|RGMG|RGMP
GMPD|PM|GMPM|GMPD
MPDN|DP|MPDP|MPDN
PDNS'|ND|PDND|PDNS'
S'NDP|DN|S'NDN|S'NDP
NDPM|PD|NDPD|NDPM
DPMG|MP|DPMP|DPMG
PMGR|GM|PMGM|PMGR
MGRS|RG|MGRG|MGRS""")
add(3,'Pramana','DHRUVA_KHANDA','71',"""SRGMP|MG|SRGMG|SRGMP
RGMPD|PM|RGMPM|RGMPD
GMPDN|DP|GMPDP|GMPDN
MPDNS'|ND|MPDND|MPDNS'
S'NDPM|PD|S'NDPD|S'NDPM
NDPMG|MP|NDPMP|NDPMG
DPMGR|GM|DPMGM|DPMGR
PMGRS|RG|PMGRG|PMGRS""")
add(4,'Poorna','DHRUVA_MISRA','71',"""SRGMPDP|MG|SRGMPMG|SRGMPDN
RGMPDND|PM|RGMPDPM|RGMPDNS'
S'NDPMGM|PD|S'NDPMPD|S'NDPMGR
NDPMGRG|MP|NDPMGMP|NDPMGRS""")
add(5,'Bhuvana','DHRUVA_SANKEERNA','71-72',"""S,R,G,MPD|PM|S,R,G,MPM|S,R,G,MPD
R,G,M,PDN|DP|R,G,M,PDP|R,G,M,PDN
G,M,P,DNS'|ND|G,M,P,DND|G,M,P,DNS'
S',N,D,PMG|MP|S',N,D,PMP|S',N,D,PMG
N,D,P,MGR|GM|N,D,P,MGM|N,D,P,MGR
D,P,M,GRS|RG|D,P,M,GRG|D,P,M,GRS""")
add(6,'Sara','MATYA_TISRA','72',"""SRG|SR|GMP||S'ND|S'N|DPM
RGM|RG|MPD||NDP|ND|PMG
GMP|GM|PDN||DPM|DP|MGR
MPD|MP|DNS'||PMG|PM|GRS""")
add(7,'Sama','MATYA_CHATHURASRA','72',"""SRGR|SR|SRGM||S'NDN|S'N|S'NDP
RGMG|RG|RGMP||NDPD|ND|NDPM
GMPM|GM|GMPD||DPMP|DP|DPMG
MPDP|MP|MPDN||PMGM|PM|PMGR
PDND|PD|PDNS'||MGRG|MG|MGRS""")
add(8,'Udaya','MATYA_KHANDA','72-73',"""SRGMG|RG|SRGMP||S'NDPD|ND|S'NDPM
RGMPM|GM|RGMPD||NDPMP|DP|NDPMG
GMPDP|MP|GMPDN||DPMGM|PM|DPMGR
MPDND|PD|MPDNS'||PMGRG|MG|PMGRS""")
add(9,'Udheena','MATYA_MISRA','73',"""SRGMPDP|MG|SRGMPDN||S'NDPMGM|PD|S'NDPMGR
RGMPDND|PM|RGMPDNS'||NDPMGRG|MP|NDPMGRS""")
add(10,'Rava','MATYA_SANKEERNA','73',"""S,R,G,MPM|DP|S,R,G,MPD
R,G,M,PDP|ND|R,G,M,PDN
G,M,P,DND|S'N|G,M,P,DNS'
S',N,D,PMP|GM|S',N,D,PMG
N,D,P,MGM|RG|N,D,P,MGR
D,P,M,GRG|SR|D,P,M,GRS""")
add(11,'Chakra','RUPAKA_TISRA','73',"""SR|GMP||S'N|DPM
RG|MPD||ND|PMG
GM|PDN||DP|MGR
MP|DNS'||PM|GRS""")
add(12,'Paththi','RUPAKA_CHATHURASRA','74',"""SR|SRGM||S'N|S'NDP
RG|RGMP||ND|NDPM
GM|GMPD||DP|DPMG
MP|MPDN||PM|PMGR
PD|PDNS'||MG|MGRS""")
add(13,'Raja','RUPAKA_KHANDA','74',"""SR|SRGMP||S'N|S'NDPM
RG|RGMPD||ND|NDPMG
GM|GMPDN||DP|DPMGR
MP|MPDNS'||PM|PMGRS""")
add(14,'Kula','RUPAKA_MISRA','74',"""SR|SRGMPDN||S'N|S'NDPMGR
RG|RGMPDNS'||ND|NDPMGRS""")
add(15,'Bindu','RUPAKA_SANKEERNA','74',"""SR|S,R,G,MPD||S'N|S',N,D,PMG
RG|R,G,M,PDN||ND|N,D,P,MGR
GM|G,M,P,DNS'||DP|D,P,M,GRS""")
add(16,'Kadamba','JHAMPA_TISRA','75',"""SRG|M|P,||S'ND|P|M,
RGM|P|D,||NDP|M|G,
GMP|D|N,||DPM|G|R,
MPD|N|S',||PMG|R|S,""")
add(17,'Makara','JHAMPA_CHATHURASRA','75',"""SMGR|G|M,||S'PDN|D|P,
RPMG|M|P,||NMPD|P|M,
GDPM|P|D,||DGMP|M|G,
MNDP|D|N,||PRGM|G|R,
PS'ND|N|S',||MSRG|R|S,""")
add(18,'Chana','JHAMPA_KHANDA','75',"""SRGMG|M|P,||S'NDPD|P|M,
RGMPM|P|D,||NDPMP|M|G,
GMPDP|D|N,||DPMGM|G|R,
MPDND|N|S',||PMGRG|R|S,""")
add(19,'Sura','JHAMPA_MISRA','75-76',"""SRGSRSR|G|M,||S'NDS'NS'N|D|P,
RGMRGRG|M|P,||NDPNDND|P|M,
GMPGMGM|P|D,||DPMDPDP|M|G,
MPDMPMP|D|N,||PMGPMPM|G|R,
PDNPDPD|N|S',||MGRMGMR|R|S,""")
add(20,'Kara','JHAMPA_SANKEERNA','76',"""S,R,G,MPM|P|D,||S',N,D,PMP|M|G,
R,G,M,PDP|D|N,||N,D,P,MGM|G|R,
G,M,P,DND|N|S',||D,P,M,GRG|R|S,""")
add(21,'Sanka','TRIPUTA_TISRA','76',"""SRG|SR|GM||S'ND|S'N|DP
RGM|RG|MP||NDP|ND|PM
GMP|GM|PD||DPM|DP|MG
MPD|MP|DN||PMG|PM|GR
PDN|PD|NS'||MGR|MG|RS""")
add(22,'Adi','TRIPUTA_CHATHURASRA','76-77',"""SMGR|SR|GM||S'PDN|S'N|DP
RPMG|RG|MP||NMPD|ND|PM
GDPM|GM|PD||DGMP|DP|MG
MNDP|MP|DN||PRGM|PM|GR
PSND|PD|NS'||MSRG|MG|RS""")
add(23,'Dushkara','TRIPUTA_KHANDA','77',"""SRGMP|GM|PD||S'NDPM|DP|MG
RGMPD|MP|DN||NDPMG|PM|GR
GMPDN|PD|NS'||DPMGR|MG|RS""")
add(24,'Leela','TRIPUTA_MISRA','77',"""SRGMPDN|MP|DN||S'NDPMGR|PM|GR
RGMPDNS'|PD|NS'||NDPMGRS|MG|RS""")
add(25,'Boga','TRIPUTA_SANKEERNA','77',"""S,R,G,MPD|MP|DN||S',N,D,PMG|PM|GR
R,G,M,PDN|PD|NS'||N,D,P,MGR|MG|RS""")
add(26,'Guptha','ATA_TISRA','77',"""SRG|RGM|P,|P,||S'ND|NDP|M,|M,
RGM|GMP|D,|D,||NDP|DPM|G,|G,
GMP|MPD|N,|N,||DPM|PMG|R,|R,
MPD|PDN|S',|S',||PMG|MGR|S,|S,""")
add(27,'Leka','ATA_CHATHURASRA','78',"""SRGM|SRGM|P,|P,||S'NDP|S'NDP|M,|M,
RGMP|RGMP|D,|D,||NDPM|NDPM|G,|G,
GMPD|GMPD|N,|N,||DPMG|DPMG|R,|R,
MPDN|MPDN|S',|S',||PMGR|PMGR|S,|S,""")
add(28,'Vithala','ATA_KHANDA','78',"""SR,G,|S,RG,|M,|M,||S'N,D,|S',ND,|P,|P,
RG,M,|R,GM,|P,|P,||ND,P,|N,DP,|M,|M,
GM,P,|G,MP,|D,|D,||DP,M,|D,PM,|G,|G,
MP,D,|M,PD,|N,|N,||PM,G,|P,MG,|R,|R,
PD,N,|P,DN,|S',|S,||MG,R,|M,GR,|S,|S,""")
add(29,'Loya','ATA_MISRA','78',"""S,R,GMPD|S,RGMPD|N,|N,
R,G,MPDN|R,GMPDN|S',|S',
S',N,DPMG|S'N,DPMG|R,|R,
N,D,PMGR|ND,PMGR|S,|S,""")
add(30,'Dheera','ATA_SANKEERNA','78-79',"""SR,G,M,PD|S,RG,M,PD|N,|N,
RG,M,P,DN|R,GM,P,DN|S',|S',
S'N,D,P,MG|S',N,D,PMG|R,|R,
ND,P,M,GR|N,D,P,MGR|S,|S,""")
add(31,'Tisra','EKA_TISRA','79',"""SRG||RGM||GMP||MPD||PDN||DNS'
S'ND||NDP||DPM||PMG||MGR||GRS""")
add(32,'Mana','EKA_CHATHURASRA','79',"""SRGM||RGMP||GMPD||MPDN||PDNS'
S'NDP||NDPM||DPMG||PMGR||MGRS""")
add(33,'Ratha','EKA_KHANDA','79',"""SRGMP||RGMPD||GMPDN||MPDNS'
S'NDPM||NDPMG||DPMGR||PMGRS""")
add(34,'Raga','EKA_MISRA','79',"""SRGMPDN||RGMPDNS'||S'NDPMGR||NDPMGRS""")
add(35,'Vasu','EKA_SANKEERNA','79',"""S,R,G,MPD||R,G,M,PDN||G,M,P,DNS'
S',N,D,PMG||N,D,P,MGR||D,P,M,GRS""")
tok=re.compile(r"[SRGMPDN][',.]?|,")
def sp(seg):
    out=[];i=0
    for m in re.finditer(r"[SRGMPDN]'?|,",seg): out.append(m.group())
    return ' '.join(out)
o=['# 35 Alankaras (Suladi sapta tala x 5 jathis), PDF pp.70-79. Generated from the compact transcription in make35.py. Pages printed in two columns (ascending left, descending right) are read column by column.','']
for no,(name,tala,pdf,rows) in T.items():
    o.append(f'@piece ALANKARA35-{no:02d}-{name.upper()} pdf={pdf} raga=MAYAMALAVAGOWLA tala={tala} kind=suladi_alankaram title="{name}"')
    rs = rows.split('\n')
    if all(r.count('||') == 1 for r in rs):  # two printed columns: left column (ascending) then right column (descending)
        cols = [[r.split('||')[k] for r in rs] for k in (0, 1)]
        for col in cols:
            for av in col: o.append(' | '.join(sp(s) for s in av.split('|')) + ' ||')
    else:
        for r in rs:
            avs=r.split('||')
            o.append(' || '.join(' | '.join(sp(s) for s in av.split('|')) for av in avs)+' ||')
    o.append('')
open('/home/claude/work/tx/07_alankara35.txt','w').write('\n'.join(o))
