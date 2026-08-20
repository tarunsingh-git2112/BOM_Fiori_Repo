sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/routing/History",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/TextArea",
        "sap/m/Button",
        "sap/m/MessageToast",
        "sap/m/MessageBox",
        "sap/m/library",
        "sap/m/UploadCollectionParameter",
        "sap/m/upload/Uploader",
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, History, Filter, FilterOperator, Dialog, Label, Text, TextArea, Button, MessageToast, MessageBox, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, sPernr, sReqid, reqLevel, LeaseQuarterRequestMDL, ReqStatus, oServiceModel, excelContent = [], ApproverLevel;

        return Controller.extend("zleasedappr.controller.UpdateLandlord", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('UpdateLandlord').attachPatternMatched(this._onObjectMatched, this);
            },
            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("Main", {}, true);
            },
            _onObjectMatched: function (oEvent) {

                that = this;
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sReqid = oArgs.ReqId;
                reqLevel = oArgs.reqLevel;
                sPernr = oArgs.sPernr;


                // Lease Quarter Model
                LeaseQuarterRequestMDL = new JSONModel([]);
                this.getView().setModel(LeaseQuarterRequestMDL, "LeaseQuarterRequestMDL");

                // Landlord Details
                var LandlordMDL = new JSONModel([]);
                this.getView().setModel(LandlordMDL, "LandlordMDL");

                // Rent Details
                var RentMDL = new JSONModel([]);
                this.getView().setModel(RentMDL, "RentMDL");

                //Attached Bills
                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");

                //Attachment for onAttachmentPressapprover
                var obj = {
                    "Attachments": []
                };

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                that.getView().getModel("oGlobalModel").setProperty("/Submit", true);


                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", false);
                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", false);
                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                // var aFiltersNew = [];
                // aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                // aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "PENDING"));
                // aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "APPROVED"));

                //Displaying Header details
                oBackEndModel.read("/LeaseQuarterRequestSet(Reqid='" + sReqid + "')", {
                    // filters: aFiltersNew,
                    success: (that._fGetLeasedItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Displaying Landlord Details
                var LFiltersNew = [];
                LFiltersNew.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqid));
                oBackEndModel.read("/LandlordSet()", {
                    filters: LFiltersNew,
                    success: (that._fGetLandlordItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Displaying Rent Details
                var RFiltersNew = [];
                RFiltersNew.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqid));
                oBackEndModel.read("/RentdetailsSet()", {
                    filters: RFiltersNew,
                    success: (that._fGetRentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });


                // Displaying Attachment Details
                var AFiltersNew = [];
                AFiltersNew.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sReqid));
                AFiltersNew.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/AttachSet()", {
                    filters: AFiltersNew,
                    success: (that._fGetAttachmentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Download list
                var DFiltersNew = [];

                oBackEndModel.read("/AttachSet()", {
                    filters: DFiltersNew,
                    success: (that._fGetAttachmentItemSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLeasedItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LeaseQuarterRequestMDL").setData(oData);
                that.Headerdata.push(oData);

                if (oData.Counter == "0") {
                    that.getView().byId("idStaff").setValue("No application made");
                }

                else if (oData.Counter == "99") {
                    that.getView().byId("idwaiting").setValue(0);
                    that.getView().byId("idStaff").setValue("Quarter is Already allotted");
                }
                else {
                    that.getView().byId("idStaff").setValue("Application is in progess");
                }

                ApproverLevel = oData.CurrentApprovalLevel;
                that.fnButtonVisibility();

            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            _fGetLandlordItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LandlordMDL").setData(oData.results);
            },

            _fGetRentItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RentMDL").setData(oData.results);
            },

            _fGetAttachmentItemSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();
            },

            fnButtonVisibility: function () {
                if (ApproverLevel == "1") {

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);

                }
                if (ApproverLevel == "2") {

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", false);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", false);

                }
                if (ApproverLevel == "3") {

                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment3", true);

                    that.getView().getModel("oGlobalModel").setProperty("/Comment1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Comment3", true);
                }
            },

            //Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var objfile = oEvent.oSource.mProperties.text;
                var filetype = 'APPROVER';
                var sSource = sServiceURL + "/AttachSet(ReqId='" + sReqid + "',FileName='" + objfile + "',FileType='" + filetype + "')/$value";
                window.open(sSource);
                window.open(obj.Uri);
            },

            // Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // oEvent.getSource().removeAllItems(); // not allowing multiple file upload
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    ftype1 = ftype;

                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        // oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sReqid;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentUploadSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            d.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },


            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");
                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }
                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            //REIM new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            //Approve Button
            onPressApprove: function () {
                var value = "APPROVED";
                this.onUpdateApprdata(value);
            },

            //Approve post/update call
            onUpdateApprdata: function (value, status) {
                this.getView().byId("idBtnApprove").setEnabled(false);
                var oALQHeadData = {};
                //Header Data
                this.Headerdata[0].ReqStatus = value;
                // this.Headerdata[0].RejectionReason = "";
                this.Headerdata[0].Counter = Number(LeaseQuarterRequestMDL.oData.Counter);

                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].Comments = "";

                this.Headerdata[0].Rent;

                var oDatTime1 = new Date();
                this.Headerdata[0].Approver1Date = oDatTime1;
                this.Headerdata[0].Approver2Date = oDatTime1;
                this.Headerdata[0].Approver3Date = oDatTime1;


                // //Attachment payload

                // var oUploadCollection = this.getView().byId("UploadCollection");
                // var cFiles = oUploadCollection.getItems().length;
                // var uploadInfo = cFiles + " file(s)";
                // //Remove deleted Attachments
                // var UI_items = oUploadCollection.getItems();
                // var oModelData = this.getView().getModel("ProjectData").getData();
                // if (oModelData.Attachments.length > 0) {
                //     for (var i = 0; i < oModelData.Attachments.length; i++) {
                //         var attachFound = false;
                //         var oModelData_fileName = oModelData.Attachments[i].Fname;
                //         for (var j = 0; j < UI_items.length; j++) {
                //             if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                //                 attachFound = true;
                //             }
                //         }
                //         if (attachFound == false) {
                //             oModelData.Attachments.splice(i, 1);
                //         }
                //     }
                // }


                // //final attachment list - to be pushed with payload
                // var oModel = this.getView().getModel("ProjectData");
                // var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                // for (var k = 0; k < oModelData.Attachments.length; k++) {

                var aAttachObj = {
                    Pernr: sPernr,
                    ReqId: sReqid,
                    FileName: "",
                    FileType: "APPROVER",
                    CreateDate: null,
                    CreateTime: null,
                    Value: "",
                    MimeType: "",
                    Uri: '',
                    // Priority: "",
                    // Slart: ""
                };
                aFinalAttachArray.push(aAttachObj);
                // }

                this.Headerdata[0].RequestToAttach = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/LeaseQuarterRequestSet", this.Headerdata[0], {
                    success: (this._fupdateApprSuccess),
                    error: (this._fBackEndInvocationError1)
                });

            },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {

                    // that.onStartUpload(); //upload Attachment

                    that.getView().byId("idBtnApprove").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                            }
                        }
                    });

                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }

            },

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                        }
                    }
                });

            },

            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Leased Quarter',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Leased Quarter',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);
                            }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },

            onPressRejectcall: function (rejecttxt) {

                //Header Data
                this.Headerdata[0].Rent;
                this.Headerdata[0].ReqStatus = "REJECTED";
                this.Headerdata[0].Comments = rejecttxt;
                this.Headerdata[0].Counter = Number(LeaseQuarterRequestMDL.oData.Counter);

                //Attachment payload

                // var oUploadCollection = this.getView().byId("UploadCollection");
                // var cFiles = oUploadCollection.getItems().length;
                // var uploadInfo = cFiles + " file(s)";

                //Remove deleted Attachments
                // var UI_items = oUploadCollection.getItems();
                // var oModelData = this.getView().getModel("ProjectData").getData();
                // if (oModelData.Attachments.length > 0) {
                //     for (var i = 0; i < oModelData.Attachments.length; i++) {
                //         var attachFound = false;
                //         var oModelData_fileName = oModelData.Attachments[i].Fname;
                //         for (var j = 0; j < UI_items.length; j++) {
                //             if (oModelData.Attachments[i].Fname == UI_items[j].getFileName()) {
                //                 attachFound = true;
                //             }
                //         }
                //         if (attachFound == false) {
                //             oModelData.Attachments.splice(i, 1);
                //         }
                //     }
                // }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachments.length; k++) {

                    var aAttachObj = {
                        Pernr: sPernr,
                        ReqId: sReqid,
                        FileName: "",
                        FileType: "APPROVER",
                        CreateDate: null,
                        CreateTime: null,
                        Value: "",
                        MimeType: "",
                        Uri: '',
                        // Priority: "",
                        // Slart: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                this.Headerdata[0].RequestToAttach = aFinalAttachArray;


                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/LeaseQuarterRequestSet", this.Headerdata[0], {
                    success: (this._fupdateRejSuccess),
                    error: (this._fBackEndInvocationError)
                });

            },

            _fupdateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("Main", {}, true);
                        }
                    }
                });

            }

        });
    });



