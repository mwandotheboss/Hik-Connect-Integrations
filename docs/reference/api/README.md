<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04). -->

# API endpoint index

All 123 endpoints in the OpenAPI, grouped by module. Every path is relative to the `areaDomain` returned by the token API.


## System-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/platform/v1/token/get`](01-system-related.md#post-api-hccgw-platform-v1-token-get) | Get the authentication token for calling the development platform via appkey(AK) and appSecret(SK) verification. |
| GET | [`/api/hccgw/platform/v1/systemproperties`](01-system-related.md#get-api-hccgw-platform-v1-systemproperties) | Get the Hik Connect for Teams platform information. |
| GET | [`/api/hccgw/platform/v1/servicepackage`](01-system-related.md#get-api-hccgw-platform-v1-servicepackage) | Get the package usage information (package type, total purchases, etc.) of the Hik Connect for Teams platform where the current user is logged in. |
| GET | [`/api/hccgw/platform/v1/streamtoken/get`](01-system-related.md#get-api-hccgw-platform-v1-streamtoken-get) | Get the Hik-Connect streaming token via the current account, and stream via Hik-Connect SDK according to the information returned by the API. |
| POST | [`/api/hccgw/platform/v1/users/get`](01-system-related.md#post-api-hccgw-platform-v1-users-get) | Get the system user list via the current account. |

## Resource-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/resource/v1/devices/add`](02-resource-related.md#post-api-hccgw-resource-v1-devices-add) | Add device by specifying the device serial No., etc. |
| POST | [`/api/hccgw/resource/v1/devices/update`](02-resource-related.md#post-api-hccgw-resource-v1-devices-update) | Edit device information. |
| POST | [`/api/hccgw/resource/v1/devices/get`](02-resource-related.md#post-api-hccgw-resource-v1-devices-get) | Get the device list by specifying device information. |
| POST | [`/api/hccgw/resource/v1/devicedetail/get`](02-resource-related.md#post-api-hccgw-resource-v1-devicedetail-get) | Search for and get the device information by device serial No. |
| POST | [`/api/hccgw/resource/v1/devices/delete`](02-resource-related.md#post-api-hccgw-resource-v1-devices-delete) | Delete device by the specifying device ID, etc. |
| POST | [`/api/hccgw/resource/v1/device/capturePic`](02-resource-related.md#post-api-hccgw-resource-v1-device-capturepic) | Capture pictures by camera channel. |
| POST | [`/api/hccgw/resource/v1/device/{deviceId}/refresh`](02-resource-related.md#post-api-hccgw-resource-v1-device-deviceid-refresh) | Synchronously refresh device status. |
| POST | [`/api/hccgw/resource/v1/areas/add`](02-resource-related.md#post-api-hccgw-resource-v1-areas-add) | Add area by specifying area-related information. |
| POST | [`/api/hccgw/resource/v1/areas/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-get) | Get the area list. |
| POST | [`/api/hccgw/resource/v1/areadetail/get`](02-resource-related.md#post-api-hccgw-resource-v1-areadetail-get) | Get area information by specifying area ID. |
| POST | [`/api/hccgw/resource/v1/areas/resources/add`](02-resource-related.md#post-api-hccgw-resource-v1-areas-resources-add) | Add resource to area by specifying the resource information. |
| POST | [`/api/hccgw/resource/v1/areas/resources/delete`](02-resource-related.md#post-api-hccgw-resource-v1-areas-resources-delete) | Delete resources from an area by resource IDs. |
| POST | [`/api/hccgw/resource/v1/areas/cameras/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-cameras-get) | Get camera list by specifying the camera information. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-alarmoutputs-get) | Get the information of alarm output resource. |
| POST | [`/api/hccgw/resource/v1/areas/alarminputs/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-alarminputs-get) | Get information of alarm input resources. |
| POST | [`/api/hccgw/resource/v1/areas/alarminputs/status/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-alarminputs-status-get) | Get the alarm input status. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/control`](02-resource-related.md#post-api-hccgw-resource-v1-areas-alarmoutputs-control) | Edit alarm output status. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/status/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-alarmoutputs-status-get) | Get alarm output status. |
| POST | [`/api/hccgw/resource/v1/areas/cameras/thumbnail/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-cameras-thumbnail-get) | Get camera thumbnail by specifying camera information. |
| POST | [`/api/hccgw/resource/v1/areas/doors/get`](02-resource-related.md#post-api-hccgw-resource-v1-areas-doors-get) | Get door information. |
| POST | [`/api/hccgw/resource/v1/timezone/get`](02-resource-related.md#post-api-hccgw-resource-v1-timezone-get) | Get the time zone list. |

## Alarm-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/alarm/v1/mq/subscribe`](03-alarm-related.md#post-api-hccgw-alarm-v1-mq-subscribe) | Subscribe to alarm information. |
| POST | [`/api/hccgw/alarm/v1/mq/messages`](03-alarm-related.md#post-api-hccgw-alarm-v1-mq-messages) | Get alarm information. |
| POST | [`/api/hccgw/alarm/v1/mq/messages/complete`](03-alarm-related.md#post-api-hccgw-alarm-v1-mq-messages-complete) | Confirm that alarms are received by specifying the batchId. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/add`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmrules-add) | Configure alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/get`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmrules-get) | Get the list of alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/update`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmrules-update) | Edit alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmpriorities/get`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmpriorities-get) | Get the alarm priority list. |
| POST | [`/api/hccgw/alarm/v1/receivingschedules/get`](03-alarm-related.md#post-api-hccgw-alarm-v1-receivingschedules-get) | Get the list of alarm arming schedule templates. |
| POST | [`/api/hccgw/alarm/v1/alarmlinkage/add`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmlinkage-add) | Configure alarm linkage. |
| POST | [`/api/hccgw/alarm/v1/alarmlog`](03-alarm-related.md#post-api-hccgw-alarm-v1-alarmlog) | Get the list of alarm logs. |
| POST | [`/api/hccgw/alarm/v1/voltagesetting/set`](03-alarm-related.md#post-api-hccgw-alarm-v1-voltagesetting-set) | Edit the low battery threshold of solar-powered cameras. |

## Message-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/rawmsg/v1/mq/subscribe`](04-message-related.md#post-api-hccgw-rawmsg-v1-mq-subscribe) | Subscribe to messages. |
| POST | [`/api/hccgw/rawmsg/v1/mq/messages`](04-message-related.md#post-api-hccgw-rawmsg-v1-mq-messages) | After you subscribe to messages, you can get messages manually from the device. |
| POST | [`/api/hccgw/rawmsg/v1/mq/messages/complete`](04-message-related.md#post-api-hccgw-rawmsg-v1-mq-messages-complete) | Confirm that message consuming is finished according to the input batchId. |

## Video-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/video/v1/recordsettings/get`](05-video-related.md#post-api-hccgw-video-v1-recordsettings-get) | Get the recording schedule. |
| POST | [`/api/hccgw/video/v1/live/address/get`](05-video-related.md#post-api-hccgw-video-v1-live-address-get) | Get the address of live view or playback. |
| POST | [`/api/hccgw/video/v1/record/element/search`](05-video-related.md#post-api-hccgw-video-v1-record-element-search) | Search for playback segments. |
| POST | [`/api/hccgw/video/v1/video/save`](05-video-related.md#post-api-hccgw-video-v1-video-save) | Trigger the standard MP4 recording storage function of device, and generate the download URL. |
| POST | [`/api/hccgw/video/v1/video/download/url`](05-video-related.md#post-api-hccgw-video-v1-video-download-url) | Get the video upload status and downloading URL. |
| POST | [`/api/hccgw/video/v1/video/device/wakeup`](05-video-related.md#post-api-hccgw-video-v1-video-device-wakeup) | Wake up a specified solar-powered camera. |

## Video Intercom Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/vims/v1/build/search`](06-video-intercom.md#post-api-hccgw-vims-v1-build-search) | Search for buildings. |
| POST | [`/api/hccgw/vims/v1/room/search`](06-video-intercom.md#post-api-hccgw-vims-v1-room-search) | Search for rooms. |
| POST | [`/api/hccgw/video/v1/isapi/proxypass`](06-video-intercom.md#post-api-hccgw-video-v1-isapi-proxypass) | Transmit ISAPI protocol transparently. |
| POST | [`/api/hccgw/proxy/v1/isapi/proxypass`](06-video-intercom.md#post-api-hccgw-proxy-v1-isapi-proxypass) | Transmit ISAPI protocol transparently. |
| POST | [`/api/hccgw/proxy/v1/areas/alarminputs/status/get`](06-video-intercom.md#post-api-hccgw-proxy-v1-areas-alarminputs-status-get) | Get alarm input status. |
| POST | [`/api/hccgw/vims/v1/person/search`](06-video-intercom.md#post-api-hccgw-vims-v1-person-search) | Search for residents. |
| POST | [`/api/hccgw/vims/v1/person/add`](06-video-intercom.md#post-api-hccgw-vims-v1-person-add) | Add a resident. |
| POST | [`/api/hccgw/vims/v1/person/update`](06-video-intercom.md#post-api-hccgw-vims-v1-person-update) | Update a resident. |
| POST | [`/api/hccgw/vims/v1/person/delete`](06-video-intercom.md#post-api-hccgw-vims-v1-person-delete) | Delete a resident. |
| POST | [`/api/hccgw/vims/v1/tempauth/get`](06-video-intercom.md#post-api-hccgw-vims-v1-tempauth-get) | Get temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/list`](06-video-intercom.md#post-api-hccgw-vims-v1-tempauth-list) | Search for temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/add`](06-video-intercom.md#post-api-hccgw-vims-v1-tempauth-add) | Add temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/update`](06-video-intercom.md#post-api-hccgw-vims-v1-tempauth-update) | Update temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/delete`](06-video-intercom.md#post-api-hccgw-vims-v1-tempauth-delete) | Delete temporary passes. |
| POST | [`/api/hccgw/devcall/v1/call/receive`](06-video-intercom.md#post-api-hccgw-devcall-v1-call-receive) | Respond to calls. |

## Access Control Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/acs/v1/remote/control`](07-access-control.md#post-api-hccgw-acs-v1-remote-control) | Open door remotely. |
| GET | [`/api/hccgw/acs/v1/encryptinfo/get`](07-access-control.md#get-api-hccgw-acs-v1-encryptinfo-get) | Get system Bluetooth encryption key. |
| POST | [`/api/hccgw/acs/v1/event/certificaterecords/search`](07-access-control.md#post-api-hccgw-acs-v1-event-certificaterecords-search) | Search for access control card swiping records. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/list`](07-access-control.md#post-api-hccgw-acspm-v1-accesslevel-list) | Get access level list of the system by condition. |
| POST | [`/api/hccgw/acspm/v1/maintain/overview/person/{id}/elementdetail`](07-access-control.md#post-api-hccgw-acspm-v1-maintain-overview-person-id-elementdetail) | Get access level apply information of the person according to person ID. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/add`](07-access-control.md#post-api-hccgw-acspm-v1-accesslevel-person-add) | Add access level by person. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/delete`](07-access-control.md#post-api-hccgw-acspm-v1-accesslevel-person-delete) | Remove access level by person. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/modify`](07-access-control.md#post-api-hccgw-acspm-v1-accesslevel-person-modify) | Assign access level by person. |

## Person-Related Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/person/v1/groups/search`](08-person-related.md#post-api-hccgw-person-v1-groups-search) | Get the department (person group) list. |
| POST | [`/api/hccgw/person/v1/groups/add`](08-person-related.md#post-api-hccgw-person-v1-groups-add) | Add a department (person group). |
| POST | [`/api/hccgw/person/v1/groups/update`](08-person-related.md#post-api-hccgw-person-v1-groups-update) | Edit the department (person group). |
| POST | [`/api/hccgw/person/v1/groups/delete`](08-person-related.md#post-api-hccgw-person-v1-groups-delete) | Delete a department (person group). |
| POST | [`/api/hccgw/person/v1/persons/add`](08-person-related.md#post-api-hccgw-person-v1-persons-add) | Add a person on the platform. |
| POST | [`/api/hccgw/person/v1/persons/update`](08-person-related.md#post-api-hccgw-person-v1-persons-update) | Update person's basic information. |
| POST | [`/api/hccgw/person/v1/persons/photo`](08-person-related.md#post-api-hccgw-person-v1-persons-photo) | Update face pictures of persons. |
| POST | [`/api/hccgw/person/v1/persons/fingercollect`](08-person-related.md#post-api-hccgw-person-v1-persons-fingercollect) | Collect fingerprints of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatefingers`](08-person-related.md#post-api-hccgw-person-v1-persons-updatefingers) | Update fingerprints of persons. |
| POST | [`/api/hccgw/person/v1/persons/cardcollect`](08-person-related.md#post-api-hccgw-person-v1-persons-cardcollect) | Collect card information of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatecards`](08-person-related.md#post-api-hccgw-person-v1-persons-updatecards) | Update cards information of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatepincode`](08-person-related.md#post-api-hccgw-person-v1-persons-updatepincode) | Update PIN code. |
| POST | [`/api/hccgw/person/v1/persons/get`](08-person-related.md#post-api-hccgw-person-v1-persons-get) | View the information (face picture, card, fingerprint, etc.) of a single person. |
| POST | [`/api/hccgw/person/v1/persons/delete`](08-person-related.md#post-api-hccgw-person-v1-persons-delete) | Delete persons. |
| POST | [`/api/hccgw/person/v1/persons/quick/add`](08-person-related.md#post-api-hccgw-person-v1-persons-quick-add) | Add a person quickly, and apply the PIN code and face picture information of the person to the device. |
| POST | [`/api/hccgw/person/v1/persons/list`](08-person-related.md#post-api-hccgw-person-v1-persons-list) | Search for person list. |
| POST | [`/api/hccgw/person/v1/persons/qrcode`](08-person-related.md#post-api-hccgw-person-v1-persons-qrcode) | Get person's QR code. |

## On-Board Monitoring Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/resource/v1/areas/vehicles/add`](09-on-board-monitoring.md#post-api-hccgw-resource-v1-areas-vehicles-add) | Add vehicle resources. |
| POST | [`/api/hccgw/resource/v1/areas/vehicles/{id}/update`](09-on-board-monitoring.md#post-api-hccgw-resource-v1-areas-vehicles-id-update) | Edit vehicle information. |
| POST | [`/api/hccgw/resource/v1/areas/vehicles/get`](09-on-board-monitoring.md#post-api-hccgw-resource-v1-areas-vehicles-get) | Search for vehicle resources. |
| POST | [`/api/hccgw/resource/v1/picture/uploadparam/get`](09-on-board-monitoring.md#post-api-hccgw-resource-v1-picture-uploadparam-get) | Get the picture upload parameters. |
| POST | [`/api/hccgw/resource/v1/accstatus/search`](09-on-board-monitoring.md#post-api-hccgw-resource-v1-accstatus-search) | Get the vehicle ACC status. |
| POST | [`/api/hccgw/vehicle/v1/driver/batchquery`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driver-batchquery) | Batch search for driver information. |
| POST | [`/api/hccgw/vehicle/v1/driver/add`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driver-add) | Add driver. |
| POST | [`/api/hccgw/vehicle/v1/driver/update`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driver-update) | Edit driver. |
| POST | [`/api/hccgw/vehicle/v1/driver/batchdel`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driver-batchdel) | Batch delete drivers. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/batchquery`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-drivergroup-batchquery) | Batch search for driver group information. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/add`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-drivergroup-add) | Add driver group. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/update`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-drivergroup-update) | Edit driver group. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/batchdel`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-drivergroup-batchdel) | Batch delete driver groups. |
| POST | [`/api/hccgw/vehicle/v1/driverFace/distribution`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driverface-distribution) | Apply driver's face pictures. |
| POST | [`/api/hccgw/vehicle/v1/driverFace/status/query`](09-on-board-monitoring.md#post-api-hccgw-vehicle-v1-driverface-status-query) | Search for the applying status of driver's face picture. |

## Attendance Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/attendance/v1/report/totaltimecard/list`](10-attendance.md#post-api-hccgw-attendance-v1-report-totaltimecard-list) | Search for Total Time Card. |

## Maintenance Services

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/maintain/v1/offline/info/list`](11-maintenance.md#post-api-hccgw-maintain-v1-offline-info-list) | Search for resources that are offline within a specified time period. |
| POST | [`/api/hccgw/maintenance/v1/list/device/detail`](11-maintenance.md#post-api-hccgw-maintenance-v1-list-device-detail) | Get the device maintenance status details. |

## BI Related

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/bi/v1/store/report/peopleflow`](12-bi.md#post-api-hccgw-bi-v1-store-report-peopleflow) | Search for the customer traffic data. |

## ANPR Related

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/bi/v1/anpr/nameList/list`](13-anpr.md#post-api-hccgw-bi-v1-anpr-namelist-list) | Search for lists manually created by users on Hik Connect for Teams. |
| POST | [`/api/hccgw/bi/v1/licensePlate/add`](13-anpr.md#post-api-hccgw-bi-v1-licenseplate-add) | Add license plates to a name list. |
| POST | [`/api/hccgw/bi/v1/nameList/detail`](13-anpr.md#post-api-hccgw-bi-v1-namelist-detail) | Search for the details of a vehicle list. |
| POST | [`/api/hccgw/bi/v1/licensePlate/update`](13-anpr.md#post-api-hccgw-bi-v1-licenseplate-update) | Edit a license plate. |
| POST | [`/api/hccgw/anpr/v1/remove/scrip/licensePlate`](13-anpr.md#post-api-hccgw-anpr-v1-remove-scrip-licenseplate) | Delete license plates. |
| POST | [`/api/hccgw/anpr/v1/licensePlate/apply/manual`](13-anpr.md#post-api-hccgw-anpr-v1-licenseplate-apply-manual) | Re-apply license plates. |
| POST | [`/api/hccgw/bi/v1/anpr/passing/record/search`](13-anpr.md#post-api-hccgw-bi-v1-anpr-passing-record-search) | Search for passing vehicle records. |
| POST | [`/api/hccgw/bi/v1/anpr/barrierGate/control`](13-anpr.md#post-api-hccgw-bi-v1-anpr-barriergate-control) | Control the barrier gate. |

## Webhook Related

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/webhook/v1/config/query`](14-webhook.md#post-api-hccgw-webhook-v1-config-query) | Get the message push configuration. |
| POST | [`/api/hccgw/webhook/v1/config/save`](14-webhook.md#post-api-hccgw-webhook-v1-config-save) | Save message push configurations. |
| POST | [`/api/hccgw/webhook/v1/config/delete`](14-webhook.md#post-api-hccgw-webhook-v1-config-delete) | Delete message push configurations. |

## Access Level Related

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/acspm/v1/template/list`](15-access-level.md#post-api-hccgw-acspm-v1-template-list) | Get the schedule template list. |
| POST | [`/api/hccgw/acspm/v1/access/level/add`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-add) | Add an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/update`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-update) | Edit the access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/delete`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-id-delete) | Delete an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/res/add`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-id-res-add) | Add resources to an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/res/delete`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-id-res-delete) | Delete resources from an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/delete`](15-access-level.md#post-api-hccgw-acspm-v1-access-level-delete) | Batch delete access levels. |
