<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), appendix A.1-A.2. -->

# Data dictionary

Enumerations and formats used across the API. Country/region codes and vehicle brands are included at the end for completeness.

## Alarm Category

| Enumeration | Description |
|---|---|
| `alarmCategoryAlarmDetection` | Alarm Main Category: Alarm Detection |
| `alarmCategoryMaintenance` | Alarm Main Category: Maintenance |
| `alarmCategoryVideo` | Alarm Main Category: Video Security |
| `alarmCategoryDriving` | Alarm Main Category: On-Board Monitoring |
| `alarmSubCategoryAlarmDevice` | Alarm Sub Category: Alarm Device |
| `alarmSubCategoryVehicle` | Alarm Sub Category: Vehicle Linked to On-Board Device |
| `alarmSubCategoryAlarmInput` | Alarm Sub Category: Alarm Input |
| `alarmSubCategoryBoxChannel` | Alarm Sub Category: Channel Linked with Hik-ProConnect Box |
| `alarmSubCategoryBoxDevice` | Alarm Sub Category: Hik-ProConnect Box |
| `alarmSubCategoryCamera` | Alarm Sub Category: Camera |
| `alarmSubCategoryEncodingDevice` | Alarm Sub Category: Encoding Device |
| `alarmSubCategoryMobileDevice` | Alarm Sub Category: On-Board Device |

## Resource Type

| Enumeration | Description |
|---|---|
| `alarmInput` | Alarm Input |
| `alarmOutput` | Alarm Output |
| `camera` | Camera |
| `vehicle` | Vehicle Linked to On-Board Device |
| `door` | Door |

## Device Category

| Enumeration | Description |
|---|---|
| `alarmDevice` | Alarm Device |
| `encodingDevice` | Encoding device |
| `mobileDevice` | On-Board Device |
| `accessControllerDevice` | Access Control Device |
| `videoIntercomDevice` | Video Intercom Device |

## Alarm Type

Event codes carried in `eventSource.eventType` of alarm messages (`/api/hccgw/alarm/v1/mq/messages`, alarm webhooks) and used when subscribing with `eventType` or creating alarm rules.

### Video Security

| Event Code | Description |
|---|---|
| `10001` | Video Tampering |
| `10002` | Motion Detection |
| `10016` | Face Capture |
| `10018` | Face Recognition |
| `10019` | People Density Detection |
| `10032` | Fire and Smoke Detection |
| `10033` | Temperature Alarm |
| `10034` | Temperature Difference Alarm |
| `10035` | Multi-Target-Type Detection |
| `10036` | Temperature Pre-Alarm |
| `10100` | Line Crossing |
| `10101` | Region Entrance |
| `10102` | Region Exiting |
| `10103` | Intrusion |
| `10106` | Fast Moving |
| `10500` | License Plate BlockList |
| `10501` | License Plate Allowlist |
| `10610` | Queuing Time Alarm |
| `10611` | Number of Queuing People Detection |
| `10621` | Abnormal Number of People |
| `10630` | Police Absence |
| `10635` | Not Wearing Mask |
| `10636` | Distance Measurement Alarm |
| `50000` | Triggered by Alarm Input |
| `100105` | People Density |
| `100657` | Leaving Queue Detection |
| `100375` | Person and Vehicle Match |
| `100376` | Person and Vehicle Mismatch |
| `50101` | Device Offline |
| `50120` | Device Reconnected |
| `50102` | Encoding Device HDD Full |
| `50110` | Invalid Access of Encoding Device |
| `50103` | Encoding Device HDD R/W Error |

### Alarm Detection

| Event Code | Description |
|---|---|
| `20008` | Restore Alarm Input |
| `70001` | Disarm |
| `70002` | Arming |
| `70003` | Instant Arming |
| `70004` | Stay Arming |
| `70006` | Alarm Clearing |
| `100302` | Bypass |
| `100303` | Bypass Restored |

### Maintenance

| Event Code | Description |
|---|---|
| `10000` | Video Loss |
| `10056` | Camera Online |
| `10057` | Camera Offline |
| `11016` | On-Board Device Online |
| `11017` | On-Board Device Offline |
| `20002` | HDD Bad Sector |
| `20003` | HDD High Temperature |
| `20005` | HDD Impact Detection Event |
| `20006` | HDD Severe Failure |
| `50002` | Camera Recording Exception |
| `70007` | Late to Disarm |
| `70113` | Duress Alarm Report |
| `70118` | Keypad Locked |
| `70119` | Keypad Unlocked |
| `70200` | Device Tampering Alarm |
| `70203` | Mains Power Lost |
| `70204` | Low Battery Voltage |
| `70205` | Host Machine Reset |
| `70213` | Auto Arming Failed |
| `70221` | Expander Disconnected |
| `70223` | Cellular Network Disconnected |
| `70224` | Wired Network Disconnected |
| `70250` | Wireless Detector Disconnected |
| `70253` | Wireless Detector Low Battery |
| `70255` | Network Camera Disconnected |
| `70302` | IP Conflicted |
| `70307` | Wi-Fi Disconnected |
| `70308` | RF Exception |
| `70309` | Cellular Network Data Exceeded |
| `70310` | Wireless Sounder Low Battery |
| `70311` | Battery Fault |
| `70402` | Wireless Repeater Disconnected |
| `70451` | Wireless Peripheral Undervoltage |
| `70452` | Wireless Peripheral Disconnected |
| `70453` | Wireless Peripheral Deleted |
| `70454` | Wireless Peripheral Added |
| `70502` | Wireless Sounder Disconnected |

### Maintenance (On-Board Device)

| Event Code | Description |
|---|---|
| `50101` | Device Offline |
| `50109` | HDD Full |
| `50112` | Read/Write Hard Disk Error |
| `50104` | Standard Mismatched |
| `50111` | Illegal Login |
| `50120` | Device Reconnected |
| `300001` | Normal Signal |
| `300002` | Signal Exception |
| `300003` | GPS Module Error |

### On-Board Monitoring

| Event Code | Description |
|---|---|
| `11009` | Speeding |
| `11010` | Rollover |
| `11011` | Collision |
| `11012` | Sharp Turn |
| `11013` | Sudden Brake |
| `11014` | Sudden Acceleration |
| `100351` | Fence for Entry Detection |
| `100352` | Deviation |
| `100359` | Smoking |
| `100360` | Using Mobile Phone |
| `100361` | Fatigue Driving |
| `100362` | Distraction |
| `100363` | Seatbelt Unbuckled |
| `100364` | Forward Collision Warning |
| `100365` | Headway Monitoring Warning |
| `100366` | Lane Deviation Warning |
| `100367` | Pedestrian Collision Warning |
| `100368` | Speed Limit Warning |
| `100369` | Blind Spot Warning |
| `100370` | Emergency Alarm |
| `100371` | Alarm Input |
| `100372` | Yawning |
| `100373` | Wearing IR Interrupted Sunglasses |
| `100374` | Absence |
| `100376` | Person and Vehicle Mismatch |
| `100377` | Driving License Expired |
| `100396` | Video Tampering |
| `100398` | Entering Route |
| `330407` | ACC ON |
| `330408` | ACC OFF |
| `330510` | Front Passenger Detection |

### Card Swiping

| Event Code | Description |
|---|---|
| `80025` | Access Granted by Card and Fingerprint |
| `80021` | Access Granted by Card, Fingerprint, and PIN |
| `80001` | Access Granted by Card |
| `80002` | Access Granted by Card and PIN |
| `80032` | Access Granted by Fingerprint |
| `80034` | Access Granted by Fingerprint and PIN |
| `80036` | Duress Alarm |
| `80072` | Access Granted by Face and Fingerprint |
| `80075` | Access Granted by Face and PIN |
| `80078` | Access Granted by Face and Card |
| `80081` | Access Granted by Face, PIN, and Fingerprint |
| `80084` | Access Granted by Face, Card, and Fingerprint |
| `80093` | Access Granted by Face |
| `80147` | Access Granted via Combined Authentication Modes |
| `100344` | Password Authenticated |
| `100620` | Access Granted by Bluetooth |
| `100571` | Access Granted via QR Code |
| `80273` | Access Granted via Keyfob |
| `80008` | Verifying Card Encryption Information Failed |
| `80009` | Max. Card Access Failed Attempts |
| `80016` | Card No. Expired |
| `80017` | Access Timed Out by Card and PIN |
| `80018` | Access Denied (Door Remained Locked or Inactive) |
| `80020` | Access Denied by Card and PIN |
| `80022` | Access Timed Out by Card, Fingerprint, and PIN |
| `80023` | Access Denied by Card, Fingerprint, and PIN |
| `80024` | Access Denied by Card and Fingerprint |
| `80026` | Access Timed Out by Card and Fingerprint |
| `80027` | No Access Level Assigned |
| `80028` | Card No. Does Not Exist |
| `80029` | Invalid Time Period |
| `80030` | Fingerprint Does Not Exist |
| `80031` | Access Denied by Fingerprint |
| `80033` | Access Denied by Fingerprint and PIN |
| `80035` | Access Timed Out by Fingerprint and PIN |
| `80073` | Access Denied by Face and Fingerprint |
| `80074` | Access Timed Out by Face and Fingerprint |
| `80076` | Access Denied by Face and PIN |
| `80077` | Access Timed Out by Face and PIN |
| `80079` | Access Denied by Face and Card |
| `80080` | Access Timed Out by Face and Card |
| `80082` | Access Denied by Face, PIN, and Fingerprint |
| `80083` | Access Timed Out by Face, PIN, and Fingerprint |
| `80085` | Access Denied by Face, Card, and Fingerprint |
| `80086` | Access Timed Out by Face, Card, and Fingerprint |
| `80094` | Access Denied by Face |
| `80099` | Live Facial Detection Failed |
| `80148` | Combined Authentication Timed Out |
| `80152` | Access Denied by Invalid M1 Card |
| `80153` | Verifying CPU Card Encryption Failed |
| `80154` | Access Denied (NFC Card Reading Disabled) |
| `80155` | EM Card Reading Not Enabled |
| `80156` | M1 Card Reading Not Enabled |
| `80157` | CPU Card Reading Disabled |
| `80173` | Authentication Mode Mismatch |
| `80263` | Password Mismatches |
| `80264` | Employee ID Does Not Exist |
| `100345` | Verifying Desfire Card Encryption Failed |
| `100346` | Absence |
| `100348` | Authentication Failed Due to Abnormal Features (e.g., Not Wearing Mask, Abnormal Skin-Surface Temperature) |
| `100621` | Access Denied by Bluetooth |
| `100572` | Access Denied by QR Code |
| `100574` | Verifying QR Code Secret Key Failed |
| `80274` | Access Denied via Keyfob |

## Alarm Source

| Enumeration | Description |
|---|---|
| `alarmInput` | Alarm Input |
| `camera` | Camera |
| `encodingDevice` | Encoding Device |
| `alarmDevice` | Alarm Device |
| `user` | User |
| `subSystem` | Partition (Area) |
| `vehicle` | Vehicle Linked to On-Board Device |
| `mobileDevice` | On-Board Device |

## Message Type

Values for `msgType` when subscribing via `POST /api/hccgw/rawmsg/v1/mq/subscribe`. Authentication events arrive with `basicInfo.eventType` equal to the number without the `Msg` prefix (e.g. `Msg110013` → `110013`).

### Video Intercom

| Enumeration Value | Description |
|---|---|
| `Msg140001` | Messages about video intercom events. |

### On-Board Monitoring

| Enumeration Value | Description |
|---|---|
| `Msg330001` | GPS Data Report |
| `Msg330101` | Alarm Triggered by Panic Button |
| `Msg330102` | Alarm Input |
| `Msg330201` | Forward Collision Warning |
| `Msg330202` | Headway Monitoring Warning |
| `Msg330203` | Lane Deviation Warning |
| `Msg330204` | Pedestrian Collision Warning |
| `Msg330205` | Speed Limit Warning |
| `Msg330301` | Blind Spot Warning |
| `Msg330401` | Sharp Turn |
| `Msg330402` | Sudden Brake |
| `Msg330403` | Sudden Acceleration |
| `Msg330404` | Rollover |
| `Msg330405` | Speeding |
| `Msg330406` | Collision |
| `Msg330407` | ACC ON |
| `Msg330408` | ACC OFF |
| `Msg330501` | Smoking |
| `Msg330502` | Using Mobile Phone |
| `Msg330503` | Fatigue Driving |
| `Msg330504` | Distraction |
| `Msg330505` | Seatbelt Unbuckled |
| `Msg330506` | Video Tampering |
| `Msg330507` | Yawning |
| `Msg330508` | Wearing IR Interrupted Sunglasses |
| `Msg330509` | Absence |
| `Msg330510` | Front Passenger Detection |
| `Msg335000` | Person and Vehicle Match |
| `Msg335001` | Person and Vehicle Mismatch |

### Authentication Event

| Enumeration Value | Description |
|---|---|
| `Msg110001` | Access Granted by Card and Fingerprint |
| `Msg110002` | Access Granted by Card, Fingerprint, and PIN |
| `Msg110003` | Access Granted by Card |
| `Msg110004` | Access Granted by Card and PIN |
| `Msg110005` | Access Granted by Fingerprint |
| `Msg110006` | Access Granted by Fingerprint and PIN |
| `Msg110007` | Duress Alarm |
| `Msg110008` | Access Granted by Face and Fingerprint |
| `Msg110009` | Access Granted by Face and PIN |
| `Msg110010` | Access Granted by Face and Card |
| `Msg110011` | Access Granted by Face, PIN, and Fingerprint |
| `Msg110012` | Access Granted by Face, Card, and Fingerprint |
| `Msg110013` | Access Granted by Face |
| `Msg110018` | Access Granted via Combined Authentication Modes |
| `Msg110019` | Skin-Surface Temperature Measured |
| `Msg110020` | Password Authenticated |
| `Msg110022` | Access Granted by Bluetooth |
| `Msg110023` | Access Granted via QR Code |
| `Msg110024` | Access Granted via Keyfob |
| `Msg110501` | Verifying Card Encryption Failed |
| `Msg110502` | Max. Card Access Failed Attempts |
| `Msg110505` | Card No. Expired |
| `Msg110506` | Access Timed Out by Card and PIN |
| `Msg110507` | Access Denied (Door Remained Locked or Inactive) |
| `Msg110509` | Access Denied by Card and PIN |
| `Msg110510` | Access Timed Out by Card, Fingerprint, and PIN |
| `Msg110511` | Access Denied by Card, Fingerprint, and PIN |
| `Msg110512` | Access Denied by Card and Fingerprint |
| `Msg110513` | Access Timed Out by Card and Fingerprint |
| `Msg110514` | No Access Level Assigned |
| `Msg110515` | Card No. Does Not Exist |
| `Msg110516` | Invalid Time Period |
| `Msg110517` | Fingerprint Does Not Exist |
| `Msg110518` | Access Denied by Fingerprint |
| `Msg110519` | Access Denied by Fingerprint and PIN |
| `Msg110520` | Access Timed Out by Fingerprint and PIN |
| `Msg110521` | Access Denied by Face and Fingerprint |
| `Msg110522` | Access Timed Out by Face and Fingerprint |
| `Msg110523` | Access Denied by Face and PIN |
| `Msg110524` | Access Timed Out by Face and PIN |
| `Msg110525` | Access Denied by Face and Card |
| `Msg110526` | Access Timed Out by Face and Card |
| `Msg110527` | Access Denied by Face, PIN, and Fingerprint |
| `Msg110528` | Access Timed Out by Face, PIN, and Fingerprint |
| `Msg110529` | Access Denied by Face, Card, and Fingerprint |
| `Msg110530` | Access Timed Out by Face, Card, and Fingerprint |
| `Msg110531` | Access Denied by Face |
| `Msg110533` | Live Facial Detection Failed |
| `Msg110545` | Combined Authentication Timed Out |
| `Msg110546` | Access Denied by Invalid M1 Card |
| `Msg110547` | Verifying CPU Card Encryption Failed |
| `Msg110548` | Access Denied (NFC Card Reading Disabled) |
| `Msg110549` | EM Card Reading Not Enabled |
| `Msg110550` | M1 Card Reading Not Enabled |
| `Msg110551` | CPU Card Reading Disabled |
| `Msg110552` | Authentication Mode Mismatch |
| `Msg110554` | Max. Card and Password Authentication Times |
| `Msg110555` | Password Mismatches |
| `Msg110556` | Employee ID Does Not Exist |
| `Msg110557` | Access Denied: Scheduled Sleep Mode |
| `Msg110559` | Verifying Desfire Card Encryption Failed |
| `Msg110560` | Absence |
| `Msg110561` | Authentication Failed Due to Abnormal Features (e.g., Not Wearing Mask, Abnormal Skin-Surface Temperature) |
| `Msg110564` | Access Denied by Bluetooth |
| `Msg110565` | Access Denied by QR Code |
| `Msg110566` | Verifying QR Code Secret Key Failed |
| `Msg110567` | Access Denied via Keyfob |

## Capability Set

Values that may appear in a camera's `abilitySet`.

| Value | Description |
|---|---|
| `2000` | Video Loss |
| `2001` | Video Tampering Detection |
| `2002` | Motion Detection |
| `2003` | PIR Alarm |
| `2004` | Face Capture |
| `2005` | Area Crossing |
| `2006` | Region Entrance |
| `2007` | Region Exiting |
| `2015` | Scene Change Detection |
| `2016` | Focal Length Detection |
| `2021` | Line Crossing Detection |
| `2022` | Intrusion Detection |
| `2023` | Region Entrance Detection |
| `2024` | Region Exiting Detection |
| `2027` | Fast Moving Detection |
| `2029` | Unattended Baggage Detection |
| `2030` | Object Removal Detection |

## Country/Region Code

| Country/Region Code | Description |
|---|---|
| `10` | Moldova |
| `11` | Russia |
| `12` | Ukraine |
| `13` | Belgium |
| `14` | Bulgaria |
| `15` | Denmark |
| `16` | Finland |
| `17` | United Kingdom |
| `18` | Greece |
| `19` | Croatia |
| `20` | Hungary |
| `21` | Israel |
| `22` | Luxembourg |
| `23` | Macedonia (changed to North Macedonia in 2018) |
| `24` | Norway |
| `25` | Portuga |
| `26` | Romania |
| `27` | Serbia |
| `28` | Azerbaijan |
| `29` | Georgia |
| `30` | Kazakhstan |
| `31` | Lithuania |
| `32` | Turkmenistan |
| `33` | Uzbekistan |
| `34` | Latvia |
| `35` | Estonia |
| `36` | Albania |
| `37` | Austria |
| `38` | Bosnia and Herzegovina |
| `39` | Ireland |
| `40` | Iceland |
| `41` | Vatican |
| `42` | Malta |
| `43` | Sweden |
| `44` | Switzerland |
| `45` | Cyprus |
| `46` | Turkey |
| `47` | Slovenia |
| `48` | Montenegro |
| `49` | Kosovo |
| `50` | Andorra |
| `51` | Armenia |
| `52` | Monaco |
| `53` | Liechtenstein |
| `54` | San Marino |
| `55` | Reserved |
| `56` | Reserved |
| `57` | Reserved |
| `58` | Reserved |
| `59` | China |
| `60` | Bahrain |
| `61` | South Korea |
| `62` | Lebanon |
| `63` | Nepal |
| `64` | Thailand |
| `65` | Pakistan |
| `66` | United Arab Emirates |
| `67` | Bhutan |
| `68` | Oman |
| `69` | North Korea |
| `70` | Philippines |
| `71` | Cambodia |
| `72` | Qatar |
| `73` | Kyrgyzstan |
| `74` | Maldives |
| `75` | Malaysia |
| `76` | Mongolia |
| `77` | Saudi Arabia |
| `78` | Brunei |
| `79` | Laos |
| `80` | Japan |
| `81` | Turkey |
| `82` | Palestinian |
| `83` | Tajikistan |
| `84` | Kuwait |
| `85` | Syria |
| `86` | India |
| `87` | Indonesia |
| `88` | Afghanistan |
| `89` | Sri Lanka |
| `90` | Iraq |
| `91` | Vietnam |
| `92` | Iran |
| `93` | Yemen |
| `94` | Jordan |
| `95` | Myanmar |
| `96` | Sikkim |
| `97` | Bangladesh |
| `98` | Singapore |
| `99` | Democratic Republic of Timor-Leste |
| `100` | Reserved |
| `101` | Reserved |
| `102` | Reserved |
| `103` | Reserved |
| `104` | Egypt |
| `105` | Libya |
| `106` | Sudan |
| `107` | Tunisia |
| `108` | Algeria |
| `109` | Morocco |
| `110` | Ethiopia |
| `111` | Eritrea |
| `112` | Somalia Democratic |
| `113` | Djibouti |
| `114` | Kenya |
| `115` | Tanzania |
| `116` | Uganda |
| `117` | Rwanda |
| `118` | Burundi |
| `119` | Seychelles |
| `120` | Chad |
| `121` | Central African |
| `122` | Cameroon |
| `123` | Equatorial Guinea |
| `124` | Gabon |
| `125` | Congo |
| `126` | Democratic Republic of the Congo |
| `127` | Sao Tome and Principe |
| `128` | Mauritania |
| `129` | Western Sahara |
| `130` | Senegal |
| `131` | Gambia |
| `132` | Mali |
| `133` | Burkina Faso |
| `134` | Guinea |
| `135` | Guinea-Bissau |
| `136` | Cape Verde |
| `137` | Sierra Leone |
| `138` | Liberia |
| `139` | Ivory Coast |
| `140` | Ghana |
| `141` | Togo |
| `142` | Benin |
| `143` | Niger |
| `144` | Zambia |
| `145` | Angola |
| `146` | Zimbabwe |
| `147` | Malawi |
| `148` | Mozambique |
| `149` | Botswana |
| `150` | Namibia |
| `151` | South Africa |
| `152` | Swaziland |
| `153` | Lesotho |
| `154` | Madagasca |
| `155` | Comoros |
| `156` | Mauritius |
| `157` | Nigeria |
| `158` | South Sudan |
| `159` | Saint Helena |
| `160` | Mayotte |
| `161` | Reunion |
| `162` | Canary Islands |
| `163` | AZORES |
| `164` | Madeira |
| `165` | Reserved |
| `166` | Reserved |
| `167` | Reserved |
| `168` | Reserved |
| `169` | Canada |
| `170` | Greenland Nuuk |
| `171` | Pierre and Miquelon |
| `172` | United State |
| `173` | Bermuda |
| `174` | Mexico |
| `175` | Guatemala |
| `176` | Belize |
| `177` | El Salvador |
| `178` | Honduras |
| `179` | Nicaragua |
| `180` | Costa Rica |
| `181` | Panama |
| `182` | Bahamas |
| `183` | Turks and Caicos Islands |
| `184` | Cuba |
| `185` | Jamaica |
| `186` | Cayman Islands |
| `187` | Haiti |
| `188` | Dominican |
| `189` | Puerto Rico |
| `190` | United States Virgin Islands |
| `191` | British Virgin Islands |
| `192` | Anguilla |
| `193` | Antigua and Barbuda |
| `194` | Collectivité de Saint-Martin |
| `195` | Autonomous country |
| `196` | Saint-Barthélemy |
| `197` | Saint Kitts and Nevis |
| `198` | Montserrat |
| `199` | Guadeloupe |
| `200` | Dominica |
| `201` | Martinique |
| `202` | St. Lucia |
| `203` | Saint Vincent and the Grenadines |
| `204` | Grenada |
| `205` | Barbados |
| `206` | Trinidad and Tobago |
| `207` | Curaçao |
| `208` | Aruba |
| `209` | Netherlands Antilles |
| `210` | Colombia |
| `211` | Venezuela |
| `212` | Guyana |
| `213` | Suriname |
| `214` | Guyane Francaise |
| `215` | Ecuador |
| `216` | Peru |
| `217` | Bolivia |
| `218` | Paraguay |
| `219` | Chile |
| `220` | Brazil |
| `221` | Uruguay |
| `222` | Argentina |
| `223` | Reserved |
| `224` | Reserved |
| `225` | Reserved |
| `226` | Reserved |
| `227` | Australia |
| `228` | New Zealand |
| `229` | Papua New Guinea |
| `230` | Salomonen |
| `231` | Vanuatu |
| `232` | New Caledonia |
| `233` | Palau |
| `234` | Federated States of Micronesia |
| `235` | Marshall Island |
| `236` | Northern Mariana Islands |
| `237` | Guam |
| `238` | Nauru |
| `239` | Kiribati |
| `240` | Fidschi |
| `241` | Tonga |
| `242` | Tuvalu |
| `243` | Wallis et Futuna |
| `244` | Samoa |
| `245` | Eastern Samoa |
| `246` | Tokelau |
| `247` | Niue |
| `248` | Cook Islands |
| `249` | French Polynesia |
| `250` | Pitcairn Islands |
| `251` | Hawaii State |

## Vehicle Brand

| Brand value | Brand |
|---|---|
| `1024` | Others |
| `1025` | AC_Schnitzer |
| `1026` | Alfa,Romeo |
| `1027` | Aston Martin |
| `1028` | AUDI |
| `1029` | La Joya |
| `1030` | PORSCHE |
| `1031` | Buick |
| `1032` | BAIC |
| `1033` | BAW |
| `1034` | BAIC Weiwang |
| `1035` | BAIC Yinxiang |
| `1036` | BENZ |
| `1037` | BMW |
| `1038` | Baojun |
| `1039` | Baolong |
| `1040` | BENTLEY |
| `1041` | Brabus |
| `1042` | BUGATTI |
| `1043` | HONDA |
| `1044` | PEUGEOT |
| `1045` | BYD |
| `1046` | Changhe |
| `1047` | Changfeng Leopaard |
| `1048` | Changcheng |
| `1049` | Changan Saloon |
| `1050` | DS |
| `1051` | SOUTHEAST |
| `1053` | Volkswagen |
| `1054` | DADI |
| `1055` | Detroit Electric |
| `1056` | DODGE |
| `1057` | Dadi |
| `1059` | Dafa |
| `1060` | TOYOTA |
| `1061` | Fuqi |
| `1062` | FORMASARI |
| `1063` | FERRARI |
| `1064` | FORD |
| `1066` | FODAY |
| `1067` | FIAT |
| `1068` | Fisker |
| `1069` | Mitsuoka |
| `1070` | Mercury |
| `1071` | Trumpchi |
| `1073` | Guangsheng |
| `1074` | Qoros |
| `1075` | Huabei |
| `1076` | Huapu |
| `1077` | Huatai |
| `1078` | Huafei |
| `1079` | HUMMER |
| `1080` | Haima |
| `1081` | Hongqi |
| `1083` | GEELY |
| `1084` | JEEP |
| `1085` | JAGUAR |
| `1086` | Jiangnan |
| `1088` | CHRYSLER |
| `1089` | CADILLAC |
| `1090` | CARISSON |
| `1091` | KANDI |
| `1092` | KOENIGSEGG |
| `1093` | Lamborghini |
| `1094` | Lifan |
| `1095` | Rolls-Royce |
| `1096` | Lincoln |
| `1097` | Linian |
| `1098` | LOTUS |
| `1099` | Lancia |
| `1100` | Lotus |
| `1101` | LAND ROVER |
| `1102` | SUZUKI |
| `1103` | LAND WIND |
| `1104` | LEXUS |
| `1105` | RENAULT |
| `1106` | MG |
| `1107` | MINI |
| `1108` | MASERATI |
| `1109` | Meiya |
| `1110` | McLaren |
| `1111` | Maybach |
| `1112` | Mazda |
| `1113` | Morgan |
| `1114` | LUXGEN |
| `1115` | Nanjing Jinlong |
| `1116` | OPEL |
| `1117` | ACURA |
| `1118` | PGO |
| `1119` | Venucia |
| `1120` | CHERY |
| `1121` | KIA |
| `1122` | Qiantu |
| `1123` | Nissan |
| `1124` | RIICH |
| `1125` | ROEWE |
| `1126` | RUF |
| `1127` | SMART |
| `1128` | Mitsubishi |
| `1129` | MAXUS |
| `1130` | SPYKER |
| `1131` | Shuanghuan |
| `1132` | Shuanglong |
| `1133` | SUBARU |
| `1134` | SKODA |
| `1135` | SAAB |
| `1136` | CIIMO |
| `1137` | STARTECH |
| `1138` | Tianma |
| `1139` | Tesla |
| `1140` | TechArt |
| `1141` | Denza |
| `1142` | Wiesmann |
| `1143` | Rely |
| `1144` | VOLVO |
| `1145` | Weichai Enranger |
| `1146` | Xinkai |
| `1147` | Xin Da Di |
| `1148` | SOYAT |
| `1149` | Hyundai |
| `1150` | SEAT |
| `1151` | CHEVROLET |
| `1152` | CITROEN |
| `1154` | Jonway |
| `1155` | Eterniti |
| `1156` | Infiniti |
| `1157` | MUSTANG |
| `1158` | Youxia |
| `1159` | Yogomo |
| `1160` | Zhongxing |
| `1161` | Zhonghua |
| `1162` | ZK Huabei |
| `1163` | ZOTYE |
| `1164` | Zhidou |
| `1165` | Kaiyi |
| `1166` | Huasong |
| `1167` | Isuzu |
| `1168` | Borgward |
| `1169` | Tongjia |
| `1170` | Hanjiang |
| `1171` | Zhinuo |
| `1172` | GreenWheel |
| `1173` | Hanteng |
| `1174` | LEVDEO |
| `1175` | Changjiang |
| `1176` | SWM |
| `1177` | FQT Motor |
| `1178` | QOROS |
| `1179` | JMC |
| `1180` | BISU |
| `1181` | CAKY |
| `1182` | Haima |
| `1183` | Ourui |
| `1537` | Ankai |
| `1538` | Ayvip |
| `1539` | Beijing Nongyong |
| `1540` | Beiben |
| `1541` | NORTH Bus |
| `1544` | Balong |
| `1546` | Succeeded |
| `1547` | Changlong |
| `1548` | Chunlan Motor |
| `1549` | Changan Commercial |
| `1552` | Dongfeng |
| `1554` | Daewoo |
| `1555` | Dayun |
| `1556` | Dima |
| `1557` | Dongwo |
| `1559` | FOTON |
| `1561` | GMC |
| `1562` | GAC GONOW |
| `1563` | Hino Light Truck |
| `1564` | Hino Heavy Truck |
| `1566` | CAMC |
| `1568` | CHTC |
| `1569` | Hentong Bus |
| `1570` | Huizhong |
| `1571` | Higer |
| `1573` | Haiou |
| `1574` | Hangtian Yuantong |
| `1575` | SPACE AUTO |
| `1576` | Huanghai |
| `1577` | Heibao |
| `1578` | Jiulong |
| `1579` | JAC |
| `1580` | Jianghuan |
| `1581` | JMC |
| `1582` | JMC(invalid) |
| `1583` | GOLDEN DRAGON |
| `1584` | Jinbei |
| `1585` | KING LONG |
| `1586` | Kama |
| `1587` | Kawei |
| `1588` | Karry |
| `1590` | UAES |
| `1592` | MAN |
| `1594` | Agricultural Vehicle |
| `1595` | NAVECO |
| `1596` | Nanjun |
| `1597` | Isuzu |
| `1598` | Youngman Bus |
| `1599` | Sany Heavy Industry |
| `1600` | Tri-Ring Shitong |
| `1602` | Tricycle |
| `1603` | Hongyan |
| `1604` | Shangrao Bus |
| `1605` | Shili Bus |
| `1606` | Shaolin Bus |
| `1607` | Forland |
| `1608` | Shifeng |
| `1609` | SUNWIN |
| `1610` | Shenlong |
| `1611` | Shenye |
| `1612` | Shuchi Bus |
| `1613` | Shaanxi Auto |
| `1614` | Scania |
| `1615` | Tangjun |
| `1616` | Taihu Bus |
| `1618` | Tongxin Bus |
| `1619` | Wanfeng |
| `1620` | Wuzheng |
| `1621` | SGMW |
| `1622` | Wuyi |
| `1624` | Wuhuan |
| `1626` | Xugong |
| `1629` | FAW |
| `1630` | Yaxing |
| `1631` | Iveco |
| `1632` | Youyi Bus |
| `1633` | Yutong |
| `1634` | Yangzi |
| `1635` | Yantai |
| `1636` | Yuejin |
| `1637` | Yingtian |
| `1639` | CNHTC |
| `1641` | Zhongtong Bus |
| `1642` | Polarsun Motor |
| `1643` | CDW |
| `1644` | Zonda |
| `1645` | Zonda |
| `1646` | Jinggong Heavy Truck |
| `1647` | Wu Zhou Long |
| `1648` | Bus |
| `1649` | Light Truck |
| `1650` | Heavy Truck |
| `1651` | Pickup Truck |
| `1652` | Mudan |
| `1653` | Chufeng Motor |
| `1654` | Jijiang |
| `1655` | SAIC Yizheng |
| `1656` | Yuexi |
| `1657` | Shenma |
| `1658` | Jiangxi Xiaofang |
| `1659` | Shunfeng |
| `1660` | Hengshan |
| `1674` | Dong Fang Hong Motor |
| `1675` | NEOPLAN |
| `1676` | Qingqi |
| `1677` | Truck |
| `1678` | Special Vehicle |
| `1679` | Trailer |
| `1681` | Wanda Bus |
| `1682` | Chang'an Suzuki |
| `1683` | Guilin |
| `1684` | Sichuan Hyundai |
| `1685` | Aochi |
| `1686` | Denway Bus |
| `1687` | FAW-Liut |
| `1688` | Wanxiang |
| `1690` | Sojen |
| `1691` | Changan |
| `1692` | Zoomlion |
| `1693` | Yinlong |
| `1694` | Jiachuan Auto |
| `1695` | Yixing |
| `1696` | Xi'an Silver Bus |
| `1697` | Yangtse |
| `1698` | Suitong |
| `1701` | Qingdao Jiefang |
| `1702` | ZTRV |
| `1703` | Wanda |
| `1704` | Shangrao |
| `1705` | ZEV |
| `1706` | EVCRRC |
| `1707` | Zhongtong |
| `1708` | Gonglu Bus |
| `1709` | BAIC |
| `1710` | Beifang |
| `1711` | Neoplan |
| `1712` | Huachuan |
| `1713` | Youyi |
| `1714` | Tongxin |
| `1715` | MG |
| `1716` | Jiachuan |
| `1717` | Nvshen |
| `1718` | Shili |
| `1719` | Shaolin |
| `1720` | Chuanjiao |
| `1721` | Chuanma |
| `1722` | GAC |
| `1723` | Hino |
| `1724` | Kandi |
| `1725` | CHTC |
| `1726` | Hentong |
| `1727` | Forta |
| `1728` | NLM |
| `1729` | Chunlan |
| `1730` | Chufeng |
| `1731` | JMMC |
| `1732` | JMC |
| `1733` | Seagull |
| `1734` | Mudan |
| `1735` | Liebao |
| `1736` | Shenlong |
| `1737` | FORLAND |
| `1738` | Hongxing |
| `1739` | Shuchi |
| `1740` | Shudu |
| `1741` | Hengshan |
| `1742` | Yuexi |
| `1743` | Yuancheng |
| `1744` | Golden Dragon |
| `1745` | Changan Oushang |
| `1746` | YOUNGMAN |
| `1747` | Lynk & Co |
| `1748` | Feidie |
| `1749` | Feichi |
| `1750` | Lishan |
| `1751` | Denway |
| `1752` | Nanjing Auto |
| `1753` | Dahan |
| `1754` | Chunzhou |
| `1755` | Dearcc |
| `1756` | Wanshan |
| `1757` | Central Europe Benz RV |
| `1758` | Yudo |
| `1759` | Junma |
| `1760` | Guojin |
| `1761` | Weltmeiter |
| `1762` | Ora |
| `1763` | NIO |
| `1764` | Lada |
| `1765` | JETOUR |
| `1766` | FORO |
| `1767` | HICOM |
| `1768` | JAC2 |
| `1769` | JEEP |
| `1770` | Jeep2 |
| `1771` | Perodua |
| `1772` | UD |
| `1773` | Toyota2 |
| `1774` | Toyota3 |
| `1775` | Isuzu |
| `1776` | Rohens |
| `1777` | Beiben Heavy Truck |
| `1778` | SSANG YONG1 |
| `1779` | SSANG YONG_old logo |
| `1780` | Haval |
| `1781` | Daihatsu2 |
| `1782` | Daewoo2 |
| `1783` | Proton1 |
| `1784` | Proton2 |
| `1785` | Proton3 |
| `1786` | Emgrand |
| `1787` | Hino |
| `1788` | Unknown |
| `1789` | KIA1 |
| `1790` | KIA_old logo |
| `1791` | KIA Borrego |
| `1792` | Alfa |
| `1793` | Equus_old logo |
| `1794` | Renault Samsung |
| `1795` | Malaysia_unknown1 |
| `1796` | Oushang |
| `1797` | BONLUCK |
| `1798` | Qiling |
| `1799` | Wanxiang |
| `1800` | SATE |
| `1801` | FLM |
| `1802` | SRMXinyuan |
| `1803` | Geometry |
| `1804` | New Baojun |
| `1805` | NETA |
| `1806` | XPENG |
| `1807` | JETTA |
| `1808` | Leading Ideal |
| `1809` | Baic Yunnan Ruili |
| `1810` | RMarvel |
| `1811` | GAC Group |
| `1812` | SOL |
| `1813` | Maple |
| `1814` | Celis |
| `1815` | Expedition |
| `1816` | LEAPMOTOR |
| `1817` | HiPhi |
| `1818` | Nissan |
| `1819` | NOVAT |
| `1820` | EXEED |
| `1821` | AIWAYS |
| `1822` | Fuda |
| `1823` | Hongqi |
| `1824` | Skyworth |
| `1825` | Beijing Hyundai |
| `1826` | ZEDRIV |
| `1827` | Guangzhou Honda |
| `1828` | Ouling |
| `1829` | Zhengzhou Nissan |
| `1830` | Changan Lincoln |
| `1831` | Changan Auto |
| `1832` | FAW Linghe |
| `1833` | SGMW |
| `1834` | Fxauto |
| `1835` | BAIC Off-Road |
| `1836` | Huachen Xinri |
| `1837` | HYCAN |
| `1838` | DORCEN |
| `1839` | Dayun Motor |
| `1840` | ISUZU |
| `1841` | SITECH DEV |
| `1842` | JAC |
| `1843` | Changan Kaicheng |
| `1844` | Artega |
| `1845` | Faralli Mazzanti |
| `1846` | GTA |
| `1847` | KTM |
| `1848` | LUMMA |
| `1849` | MINI Coupe |
| `1850` | Noble |
| `1851` | WEY |
| `1852` | YAMAHA |
| `1853` | BEIJING |
| `1854` | FAW-Xiali |
| `1855` | Besturn |
| `1856` | SAIC Tangshan Bus |
| `1857` | SAIC MAXUSMAXUS |
| `1858` | SAIC Hongyan |
| `1859` | CNHTC Wangpai |
| `1860` | Toyota Crown |
| `1861` | Leshi |
| `1862` | PGO |
| `1863` | Lingbao |
| `1864` | Lifan Junma |
| `1865` | Lorinser |
| `1866` | BAIC Ruixiang |
| `1867` | NAC Changda |
| `1868` | Geely Gleagle |
| `1869` | Geely Emgrand |
| `1870` | Geely Englon |
| `1871` | Taihu |
| `1872` | Lantu |
| `1873` | Pagani |
| `1874` | Guangma |
| `1875` | Hengrui Auto |
| `1876` | Genesis |
| `1877` | Man |
| `1878` | Ranz |
| `1879` | Songsan |
| `1880` | Polestar |
| `1881` | ZEEKR |
| `1882` | ARCFOX |
| `1883` | BYD,Yuan |
| `1884` | BYD,Tang |
| `1885` | BYD,Song |
| `1886` | BYD,Han |
| `1887` | BYD,Qin |
| `1888` | Bike |
| `1889` | Weichai |
| `1890` | Ford Mustang |
| `1891` | Koenigsegg |
| `1892` | Yulu |
| `1893` | SALEEN |
| `1894` | MANSORY |
| `1895` | Suda |
| `1896` | Mustang EV |
| `1897` | GWM Huaguan |
| `1898` | LongRiverEV |
| `1899` | IAT |
| `1900` | Feifan |
| `1901` | LinkTour |
| `1902` | Feishen |
| `1903` | Qilu |
| `1904` | Apollo |
| `1905` | Caterham |
| `1906` | Conquest |
| `1907` | Dacia |
| `1908` | Zenvo |
| `1909` | BAICLITE |
| `1910` | AUX |
| `1911` | Proton |
| `1912` | SEAT |
| `1913` | BLUECAR |
| `1914` | NOMA |
| `1915` | Suzuki |
| `1916` | Tankar |
| `1917` | Valle |
| `1918` | VeiculoLongo |
| `1919` | TATA |
| `1920` | Ashok Leyland |
| `1921` | Mahindra |
| `1922` | Eicher |
| `1923` | BharatBenz |
| `1924` | Force Motors |
| `1925` | SML ISUZU |
| `1926` | MAN Trucks |
| `1927` | POCCO |
| `1928` | ASTON MARTIN |
| `1929` | YOGOMO |
| `1930` | BAIC Huansu |
| `1931` | Dongfeng Huashen |
| `1932` | DMC |
| `1933` | Dongfeng Fengshen |
| `1934` | CNHTC Haoman |
| `1935` | DORCEN |
| `1936` | Nanjun Bus |
| `1937` | Hyundai Truck & Bus |
| `1938` | SHACMAN Commercial Vehicle |
| `1939` | SHACMAN Light Truck |
| `1940` | C&C Trucks |
| `1941` | Horki |
| `1942` | Oulang |
| `1943` | ASTON,MARTIN |
| `1944` | GWM Haval |
| `1945` | SHACMAN Heavy Truck |
| `1946` | Diandongwu |
| `1947` | Dongfeng Liuqi Chenglong |
| `1948` | GWM WEY |
| `1950` | GAC AION |
| `1951` | FAW Jiefang |
| `1953` | Skyworth |
| `1954` | Xinyuan |
| `1956` | Feifan |
| `1957` | Dongfeng Fukang |
| `1958` | Geely Jialong |
| `1959` | Dongfeng,Ruitaite |
| `1960` | AC SCHNITZER |

