<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), appendix A.4. -->

# Status and error codes

Every response carries `errorCode`: `"0"` means success; anything else is a failure, usually with a `message` such as `"SECRET_KEY_NOT_EQUALS{OPEN300002}"`. The prefix tells you which layer rejected the call.

## Internal Errors

| Code | Meaning | What to do |
|---|---|---|
| `CCF000001` | Parameter error. | Compare documents to check if the parameter is correct. |
| `CCF000004` | Database operation failed. | Check the database operation. |
| `CCF000005` | No permission to operate this resource. | Check your permissions. |
| `CCF000007` | Internal calling failed. | Check request parameters according to the error message. |
| `CCF038002` | Name length exceeded limit. | Adjust name length. |
| `CCF038005` | Name cannot contain special characters. | Remove special characters. |
| `CCF038007` | User is not assigned with the access level. | Contact the platform to check person's access level. |
| `CCF038009` | Person group does not exist. | Person group does not exist. |
| `CCF038014` | Invalid first name of person. | Check and edit the first name of person. |
| `CCF038015` | Invalid family name of person. | Check and edit the family name of person. |
| `CCF038016` | Invalid person ID. | Check the person's personCode. |
| `CCF038017` | Invalid person's full name. | Check the person's full name. |
| `CCF038019` | Invalid person email. | Check the email. |
| `CCF038020` | Invalid person's phone No. | Check the phone No. |
| `CCF038021` | Invalid person's description. | Check the person's description. |
| `CCF038022` | Invalid person's validity. | Check the person's validity. |
| `CCF038023` | Person does not exist. | Person does not exist. |
| `CCF038024` | Person ID already exists. | Check the person 's personCode. |
| `CCF038025` | Person ID does not exist. | Check the person 's personCode. |
| `CCF038026` | Person's picture does not exist. | Check the person's picture. |
| `CCF038028` | Saving the person's picture failed. | Check if the picture information is correct. |
| `CCF038029` | No more persons are allowed. | Check the number of added persons (free:100, fee-paying: 50,000. |
| `CCF038031` | Adding person failed. | Check all information of added persons. |
| `CCF038032` | No more cards for a person are allowed. | Check the number of cards for a person (max. 2). |
| `CCF038034` | Duplicate card No. | Duplicate card No. |
| `CCF038035` | Card does not exist. | Card does not exist. |
| `CCF038036` | Card No. length exceeded limit. | Card No. length exceeded limit. |
| `CCF038037` | Card No. is empty. | Check if empty string is entered for card No. |
| `CCF038038` | Invalid card No. | Check if card No. meets the requirement. |
| `CCF038039` | No more fingerprints for a person are allowed. | Check the number of fingerprints for a person (max. 2). |
| `CCF038042` | Fingerprint does not exist. | Fingerprint does not exist. |
| `CCF038052` | Email address already exist (remote calling error code). | Email address already exist. |
| `CCF038055` | Duplicate person's PIN code. | Set PIN code again. |
| `CCF038059` | Updating card failed. | Check the card data. |
| `CCF038060` | Updating fingerprint failed. | Check the fingerprint data. |
| `CCF038061` | Updating additional attribute failed. | Check if the PIN code configuration is appropriate. Modify the PIN code and try again. |
| `CCF038062` | Updating picture failed. | Check the picture data. |
| `CCF038064` | No matched department by search condition. | Check if search condition is valid. |
| `CCF038065` | Device does not exist. | Check if the device is on the platform. |
| `CCF038066` | Fingerprint data length exceeded limit. | Check fingerprint data length. |
| `CCF038067` | Duplicate fingerprint. | Check fingerprint. |
| `CCF038068` | Duplicate profile picture. | Check profile picture. |
| `CCF038084` | Collecting card No. by device failed. | Check if the device is on the platform. |
| `CCF038085` | Collecting fingerprint by device failed. | Check if the device is on the platform. |
| `CCF038089` | Phone No. has been occupied. | Check the phone No. |
| `CCF021103` | Area name already exists. | Modify the area name. |
| `CCF021307` | Device does not exist. | Device does not exist. |
| `CCF021008` | Not supported by current device version. | Check if the device supports the function. |
| `EVZ20002` | Device does not exist. | Incorrect device registration region or the device does not exist. Please enter the correct device serial number. |
| `EVZ20007` | Device offline. | Device offline. Please check its network connection. |
| `EVZ20008` | Device response timed out. | Device response timed out. |
| `EVZ20010` | Incorrect device verification code. | Incorrect device verification code. Please check the device verification code and try again. |
| `EVZ20013` | The device has been added by another account. | The device is already added to a Hik-Connect account or another Hik-ProConnect account. |
| `EVZ20014` | Incorrect device serial No. | Incorrect device serial number. Please check the device serial number and try again. |
| `EVZ20017` | The device has been added by yourself. | The device has been added by yourself. |
| `LAP000001` | Parameter error. | Check API parameters. |
| `LAP000004` | Service calling blow exception. | Calling timed out. Please call again. |
| `VMS000000` | System error. / |  |
| `VMS000001` | Parameter error. | Check API parameters. |
| `VMS000003` | No resource found or resource does not exist. | Check if resource exists. |
| `VMS000004` | Database operation failed. | Check the database operation. |
| `VMS000005` | No permission to operate this resource. | Apply for permission to operate the resource. |
| `VMS000007` | Internal calling failed. | Check the system environment. |
| `VMS000008` | Redis operation failed. | Check if Redis is normal or check if the request sent to Redis is correct. |
| `VMS000009` | Concurrent requests (distributed lock is enabled). | Please try again later, or check if the distributed operations are locked. |
| `VMS001000` | Gateway error. | Please try again later, or check if the gateway is normal. |
| `VMS001001` | Service instance unavailable. | Service is overloaded. Please try again later, or check if the network is normal. |
| `VMS003001` | This email has been registered on the platform. | Please register with another email. |
| `VMS003002` | The user does not exist. | Check if the user exists or apply for a new user account. |
| `VMS004004` | Invalid role ID. | Check the role ID. |
| `VMS004005` | No permission. | Apply for the corresponding permission. |
| `VMS020007` | Get information from Hik- Connect. | Check if the device is offline or the registration failed. |
| `VMS021008` | The device version is not supported. | Check the device version or change to another device. |
| `VMS021102` | The area already exists. | Check if the area already exists. |
| `VMS021103` | The area name already exits. | Change the area name. |
| `VMS021104` | No more areas can be added. | Delete some areas or cancel adding areas. |
| `VMS021105` | Maximum area levels reached. | Switch the area level. |
| `VMS021106` | No more logical resources can be added to the VMS system. | Delete some logical resources from the VMS system or cancel adding logical resources to the VMS system. |
| `VMS021107` | No more logical resources can be added to the area. | Delete some logical resources from the area or cancel adding logical resources to the area. |
| `VMS021108` | Duplicate license plate No. | License plate No. already exists. |
| `VMS021109` | Device already linked with another vehicle. | Device already linked with another vehicle. |
| `VMS021110` | Vehicle does not exist. / |  |
| `VMS021301` | Adding the device... | Please try again later. |
| `VMS021302` | The device has been added. | Check if the device has been added. |
| `VMS021303` | The device already exits in the system. | Check if the device already exists in the system. |
| `VMS021305` | The device name already exists. | Change the device name. |
| `VMS021306` | Adding the device timed out. | Please try again later. |
| `VMS021307` | The device does not exist. | Check if the device exists. |
| `VMS021308` | Refreshing the device... | Please try again later. |
| `VMS021309` | Incorrect device type. | Check the device type. |
| `VMS021311` | No more devices can be added. | Delete some devices or cancel adding devices. |
| `VMS021314` | Device offline. | Check if the device is online. |
| `VMS021315` | Invalid serial No. | Check if the serial No. is valid. |
| `VMS021316` | The device belongs to another user. | Check if the device belongs to yourself. |
| `VMS021337` | Importing resource failed. | Importing resource failed for adding device. |
| `VMS022531` | Ezviz response error. / |  |
| `VMS022533` | Device response error. / |  |
| `VMS022535` | Not supported by device. / |  |
| `VMS022543` | Device offline. / |  |
| `VMS022553` | Invalid operation. / |  |
| `VMS023001` | Sending the email failed. | Please try again later. |
| `VMS023002` | Duplicate color. | Please try again later. |
| `VMS023003` | The priority name already exits. | Change the priority name. |
| `VMS023004` | The alarm category name already exists. | Change the alarm category name. |
| `VMS023005` | The email template name already exists. | Change the email template name. |
| `VMS023006` | The system email is not configured. | Configure the system email first. |
| `VMS023007` | Repeatedly acknowledging the alarm. | Check if the alarm is acknowledged. |
| `VMS023008` | The alarm configuration already exists. | Check if the alarm configuration already exists. |
| `VMS038005` | Number of persons in the room exceeds limit. | Check if the number of persons in the room exceeds the limit. |
| `VMS038009` | Adding person failed. | This error message will be sent by the person group when the employee ID is not obtained by the internal protocol. |
| `VMS038011` | Wrong person type added to the room. | Check if a householder is added to a room with an existing householder or a family member is added to a room without a householder. |
| `VMS038012` | No permission for adding persons to the room. | Check if the person who wants to add persons is the householder. |
| `VMS038014` | Resident already in the room. | The resident is already in the room. |
| `VMS038019` | The calling record does not exist. | Check the calling record ID. |
| `VMS038026` | Email address already exists. | Email address already exists. |
| `VMS038027` | Call answered. | Call answered. |
| `VMS038028` | Resident does not exist. | Resident does not exist. |
| `VMS038029` | Call from device canceled. | Call from device canceled. |
| `VMS040002` | Duplicate name. | Edit name. |
| `VMS040003` | Name length exceeded limit. | Edit name. |
| `VMS040004` | Name is empty Edit name. |  |
| `VMS040005` | Name contains special characters. | Edit name. |
| `VMS040011` | No more access schedule templates are allowed. | Delete access schedule templates. |
| `VMS040012` | The default schedule template cannot be modified Do not modify the default schedule template. |  |
| `VMS040013` | No more access levels are allowed on the platform. | Delete access levels. |
| `VMS040014` | No more holidays are allowed. | Delete holiday schedules. |
| `VMS040015` | Select at least one access point. | The access point parameter cannot be empty. |
| `VMS040016` | Access level does not exist. | Check if the access point exists. |
| `VMS040017` | No more than 4 access schedules can be linked with one person for an access point. | No more than 4 access schedules can be configured for a single person on a single device. |
| `VMS040018` | No valid credential for the person. | Check credential information for the person. |
| `VMS040020` | The current device is in applying process... | Please try again later. Wait for the current applying to finish. |
| `VMS040101` | No more schedule templates are allowed on device. | Delete schedule templates on device. |
| `VMS040102` | No more holiday groups are allowed on device. | Delete holiday group schedules on device. |
| `VMS040103` | No more holidays are allowed on device. | Delete holiday schedules on device. |
| `VMS040104` | No more weekly schedules are allowed on device. | Delete weekly schedules on device. |
| `VMS040105` | Access group settings are not applied to device. | Please contact technical support. |
| `VMS040106` | Fingerprint length mismatch. |  |
| `VMS040107` | No valid card reader for the fingerprint currently. |  |
| `VMS040108` | Applying fingerprint failed. | Please contact technical support. |
| `VMS040109` | Fingerprint module offline |  |
| `VMS040110` | Quality of fingerprint is low. |  |
| `VMS040111` | No more fingerprints are allowed on card reader. |  |
| `VMS040112` | Duplicate fingerprint. |  |
| `VMS040113` | Duplicate fingerprint ID. |  |
| `VMS040114` | Invalid fingerprint ID. |  |
| `VMS040115` | Fingerprint module does not require configuration. |  |
| `VMS040116` | Device does not support applying fingerprints |  |
| `VMS040117` | Fingerprint card reader version too old (employee No. not supported). |  |
| `VMS040118` | Fingerprint type not supported. |  |
| `VMS040119` | No valid card reader for the face picture currently. |  |
| `VMS040120` | Visit schedule template does not exist. |  |
| `VMS040121` | Password length mismatch. |  |
| `VMS040122` | The current device only supports 6-digit password. |  |
| `VMS051025` | ANPR resource limit. / |  |
| `VMS051026` | The camera ID is empty. / |  |
| `VMS051027` | Invalid time format. / |  |
| `VMS051028` | The start time must be ealier than the end time. / |  |
| `VMS051002` | The license plate ID does not exist. | Check the existing license plate ID from the name list details. |
| `VMS051001` | The license plate already exists in the current name list. | The license plate is unique within the same name list and cannot be added repeatedly. |
| `VMS051070` | The start time format is invalid. / |  |
| `VMS051072` | The end time format is invalid. / |  |
| `VMS051010` | The name list ID does not exist. | The name list ID does not exist. Check the correct name list ID entered in the system. |

## Device (ISAPI) Errors

| Code | Meaning | What to do |
|---|---|---|
| `THD_ISAPI_0x20000004` | Device busy. | During fingerprint or card collecting, if the fingerprint or card information are not entered in the request, this error will occur. Please collect information in the regular course. |
| `THD_ISAPI_0x60000003` | XML message error (e.g., incorrect value of node). | Please contact technical support. |
| `THD_ISAPI_0x60000017` | JSON message error. | Please contact technical support. |
| `THD_ISAPI_0x60000019` | Missing parameters in the message. | Please contact technical support. |
| `THD_ISAPI_0x6000001C` | Containing invalid characters. / |  |
| `THD_ISAPI_0x6000001D` | Name too long. / |  |
| `THD_ISAPI_0x60000025` | The parameter value exceeded limit. / |  |
| `THD_ISAPI_0x6000002D` | Number of face picture libraries exceeded limit. / |  |
| `THD_ISAPI_0x6000002E` | Number of face pictures exceeded limit. / |  |
| `THD_ISAPI_0x6000002F` | Picture data detection failed. / |  |
| `THD_ISAPI_0x60000030` | Invalid face picture data PID. / |  |
| `THD_ISAPI_0x60000031` | Invalid face picture library ID. / |  |
| `THD_ISAPI_0x60000032` | Data library version of face picture library mismatch. / |  |
| `THD_ISAPI_0x60000033` | Incorrect verification code. / |  |
| `THD_ISAPI_0x60000034` | Face picture library data error. / |  |
| `THD_ISAPI_0x60000035` | Multi-face target error (multiple valid targets exist among pictures imported to face picture library, and are not differentiated by coordinates). / |  |
| `THD_ISAPI_0x60000036` | No target detected in the picture. / |  |
| `THD_ISAPI_0x60000037` | Sub-picture modeling failed. / |  |
| `THD_ISAPI_0x60000038` | Incorrect name. / |  |
| `THD_ISAPI_0x60000039` | Name already exists. / |  |
| `THD_ISAPI_0x6000003A` | Importing pictures to face picture library... / |  |
| `THD_ISAPI_0x6000003B` | Invalid picture format. / |  |
| `THD_ISAPI_0x6000003C` | Invalid picture resolution. |  |
| `THD_ISAPI_0x6000003D` | Picture size too large. |  |
| `THD_ISAPI_0x6000003E` | Picture size too small. |  |
| `THD_ISAPI_0x6000005F` | The maximum length of password is 16. |  |
| `THD_ISAPI_0x60000060` | Password mismatch. |  |
| `THD_ISAPI_0x60000063` | Deleting failed. |  |
| `THD_ISAPI_0x60000068` | No data returned from face picture comparison search. |  |
| `THD_ISAPI_0x60000069` | No data returned from face picture library search. |  |
| `THD_ISAPI_0x6000006A` | Concurrent processing is not supported. | The device is performing operation of picture modeling. |
| `THD_ISAPI_0x6000006B` | No data to be modeled in face picture library. |  |
| `THD_ISAPI_0x6000006C` | The upper layer applied duplicate custom face picture library ID. |  |
| `THD_ISAPI_0x6000006D` | The upper layer applied duplicate custom person ID. |  |
| `THD_ISAPI_0x6000006E` | Downloading URL failed. |  |
| `THD_ISAPI_0x6000006F` | Downloading URL not started yet. |  |
| `THD_ISAPI_0x60000071` | Internal device modeling error. |  |
| `THD_ISAPI_0x60000072` | Face picture modeling error. |  |
| `THD_ISAPI_0x60000073` | Face picture categorization error. |  |
| `THD_ISAPI_0x60000074` | Face feature modeling error. |  |
| `THD_ISAPI_0x60000075` | Face picture analysis modeling error. |  |
| `THD_ISAPI_0x60000082` | Pupil distance parameter error (the min. value is larger than the max. value, or the configured max. value is smaller than the min value). |  |
| `THD_ISAPI_0x60000083` | Duplicate alarm linkage name. |  |
| `THD_ISAPI_0x60006000` | Overlapped time periods. |  |
| `THD_ISAPI_0x60006001` | Overlapped holiday schedules. |  |
| `THD_ISAPI_0x60006002` | Card No. is not sorted in order. |  |
| `THD_ISAPI_0x60006003` | Card No. does not exist. |  |
| `THD_ISAPI_0x60006004` | Incorrect card No. |  |
| `THD_ISAPI_0x60006008` | No more cards are allowed. |  |
| `THD_ISAPI_0x60006009` | Downloading holiday group failed. |  |
| `THD_ISAPI_0x60006014` | Multiple cards for a single person is not supported. |  |
| `THD_ISAPI_0x60006015` | Face picture to be deleted does not exist. |  |
| `THD_ISAPI_0x60006019` | Incorrect finger No. |  |
| `THD_ISAPI_0x6000601a` | Incorrect fingerprint type. |  |
| `THD_ISAPI_0x6000601b` | Fingerprint is not linked with employee No. or card No. (the employee No. or card No. field is empty). |  |
| `THD_ISAPI_0x6000601c` | Fingerprint already exists. |  |
| `THD_ISAPI_0x6000601d` | Fingerprint module does not require configuration. |  |
| `THD_ISAPI_0x6000601e` | Card reader does not support deleting fingerprint by pressing fingerprint ID. |  |
| `THD_ISAPI_0x6000601f` | Employee No. does not exist. |  |
| `THD_ISAPI_0x60006020` | Employee No. already exists. |  |
| `THD_ISAPI_0x60006033` | Card No. already exists. |  |
| `THD_ISAPI_0x60006034` | The length of fingerprint data is 0. |  |
| `THD_ISAPI_0x60006035` | Incorrect card reader No. |  |
| `THD_ISAPI_0x60006036` | Incorrect employee No. |  |
| `THD_ISAPI_0x60006039` | Admin password not configured yet (for prompting on configuring activation code on device). |  |
| `THD_ISAPI_0x6000603a` | Picture does not exist. |  |
| `THD_ISAPI_0x6000603b` | Ocular distance too narrow. |  |
| `THD_ISAPI_0x6000603c` | Face picture data less than 1 KB. |  |
| `THD_ISAPI_0x6000603d` | Picture information verification failed. |  |
| `THD_ISAPI_0x6000603e` | Face rating failed. |  |
| `THD_ISAPI_0x6000603f` | Converting QR code picture failed. |  |
| `THD_ISAPI_0x60006040` | Number of fingerprints reached limit. |  |
| `THD_ISAPI_0x60007000` | Number of persons reached limit. |  |

## openAPI Errors

| Code | Meaning | What to do |
|---|---|---|
| `OPEN000000` | System internal errors. / |  |
| `OPEN000001` | The AK does not exist. | Check if the AK is correct. |
| `OPEN000002` | Incorrect SK. | Check if the SK is correct. |
| `OPEN000003` | The user does not exists. | Check if the user exists. |
| `OPEN000004` | The system does not exist. | Check if the system exists. |
| `OPEN000005` | Linking the HCC account with the AK and SK failed. | Check the parameters or try again later. |
| `OPEN000006` | Token expired. | Please try again later. |
| `OPEN000007` | Token exception. | Check if the token is correct. |
| `OPEN000008` | Parameter conversion exception. | Check the parameters. |
| `OPEN000009` | Network exception. | Please try again later. |
| `OPEN000010` | Parameter verification exception. | Check the parameters. |
| `OPEN000011` | The requested resources are not available yet. | Check if the requested resources are available. |
| `OPEN000012` | The message submission ID (batchId) does not exist. | Check the submission ID or try again later. |
| `OPEN000013` | The alarm offset AK does not exist. | Check the alarm offset AK or try again later. |
| `OPEN000014` | Incorrect format of alarm picture URL. | Check the format of alarm picture URL or try again later. |
| `OPEN000015` | Alarm message conversion failed. | Please try again later. |
| `OPEN000016` | The alarm information is not subscribed. | Check if the alarm information is subscribed. |
| `OPEN000017` | Adding resource failed. | Adding resource failed. |
| `OPEN000018` | Hik-Connect server error. | Hik-Connect server error. |
| `OPEN000019` | Hik-Connect server response error. | Hik-Connect server response error. |
| `OPEN000020` | Saving file failed. | Saving file failed. |
| `OPEN000021` | No permission for viewing the resource No permission for viewing the resource |  |
| `OPEN000022` | No permission for managing the source. | No permission for managing the source. |
| `OPEN000023` | Reading Dynamo failed. | Reading Dynamo failed. |
| `OPEN000024` | Number of resources for request exceeded limit. | Reduce the number of resources for request. |
| `OPEN000025` | Number of records on each page exceeded limit. | The number of records on each page should be from 1 to 500. |
| `OPEN000026` | Incorrect time format. | The time should be represented by "yyyy-MM- ddTHH:mm:ss". |
| `OPEN000027` | The time range set for search exceeded limit. | The time range for search should be no more than a day. |
| `OPEN000028` | Area ID is empty. | Enter an area ID. |
| `OPEN000029` | Incorrect request volume. | Check the parameter description. |
| `OPEN000030` | Start time of search is later than end time of search. | Set the start time of search earlier than the end time of search. |
| `OPEN000031` | Area does not exist. | Check if areaID is correct. |
| `OPEN000501` | Device does not exist. | Check if the input parameter is correct. |
| `OPEN000502` | Cloud storage configuration information not found. | Check if cloud storage is configured. |
| `OPEN000503` | Camera resource does not exist. | Check if the input resource request parameter is correct. |
| `OPEN000504` | Adding area failed. | Check the parameter according to error information. |
| `OPEN000505` | Adding resource failed. | Check the parameter according to error information. |
| `OPEN000510` | Area already exists. | Edit area name. |
| `OPEN000511` | Resource already exists. | Do not add the same resource twice. |
| `OPEN000550` | No response to request. | Check if the device supports this function. |
| `OPEN000552` | Error returned from request. | Troubleshoot according to error information. |
| `OPEN000554` | Device offline. | Check the device status. |
| `OPEN000555` | Device response timed out. | Check if the device supports this function. |
| `OPEN000556` | Device capturing failed. | Check the device status and if the device supports this function. |
| `OPEN000601` | Adding device failed. | Check the error message. |
| `OPEN010001` | Adding driver failed. | Check the parameters. |
| `OPEN010002` | Editing driver failed. | Check the parameters. |
| `OPEN010003` | Batch searching for driver information failed. | Check the parameters. |
| `OPEN010004` | Adding driver group failed. | Check the parameters. |
| `OPEN010005` | Editing driver group failed. | Check the parameters. |
| `OPEN010006` | Batch searching for driver group information failed. | Check the parameters. |
| `OPEN010007` | Applying driver's face picture failed. | Check the parameters. |
| `UD12345` | B |  |

