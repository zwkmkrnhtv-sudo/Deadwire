# living.py name... : people who are still alive. Same way as dead.py, without the dying.
import sys,pickle; import dead; from dead import *
U=R_+U_
LIVING=dict(
 folk1=dict(weights={R_+'caucasian-male-young':.8,R_+'caucasian-male-old':.2,U+'male-young-averagemuscle-averageweight':1},outfit='outfit_male_casualsuit05',shoes='shoes_shoes02',hair='hair_short02',skin='skin_young_caucasian_male_bare.jpg',split=up,seed=11,eyes='eyes_brown.png',hairlook=(.8,.8,.8)),
 folk2=dict(weights={R_+'african-female-young':.9,R_+'african-female-old':.1,U+'female-young-averagemuscle-averageweight':1},outfit='outfit_female_casualsuit01',flat=True,print_='sleeves',shoes='shoes_shoes02',hair='hair_ponytail01',skin='skin_young_african_female_bare.jpg',body='body_female1605',split=up,seed=12,eyes='eyes_darkbrown.png',hairlook=(.8,.8,.8)),
 folk3=dict(weights={R_+'asian-male-old':.8,R_+'asian-male-young':.2,U+'male-old-averagemuscle-averageweight':1},outfit='outfit_male_worksuit01',shoes='shoes_shoes01',hair='hair_short04',skin='skin_old_asian_male_bare.jpg',split=up,seed=13,eyes='eyes_darkbrown.png',hairlook=(1.3,1.3,1.3)),
 folk4=dict(weights={R_+'caucasian-female-old':.6,R_+'caucasian-female-young':.4,U+'female-old-averagemuscle-averageweight':1},outfit='outfit_female_casualsuit01',flat=True,shoes='shoes_shoes05',hair='hair_bob01',skin='skin_middleage_caucasian_female_bare.jpg',body='body_female1605',split=up,seed=14,eyes='eyes_green.png',hairlook=(1.,1.,1.)),
 raider1=dict(weights={R_+'caucasian-male-young':.5,R_+'caucasian-male-old':.5,U+'male-young-averagemuscle-minweight':1},outfit='outfit_male_casualsuit04',flat=True,shoes='shoes_shoes01',hair=None,skin='skin_middleage_caucasian_male_bare.jpg',split=up,seed=15,eyes='eyes_grey.png'),
 raider2=dict(weights={R_+'african-male-young':.7,R_+'caucasian-male-old':.3,U+'male-young-maxmuscle-averageweight':1},outfit='outfit_male_casualsuit06',flat=True,shoes='shoes_shoes01',hair='hair_short03',skin='skin_middleage_african_male_bare.jpg',split=up,seed=16,eyes='eyes_brown.png',hairlook=(.7,.7,.7)),
)
for n in sys.argv[1:]:
    r=make(n,**LIVING[n],alive=True,jaw=0,ragged=0,hands=(26,34,20)); pickle.dump(r,open('/tmp/dead_'+n+'.pkl','wb'))
