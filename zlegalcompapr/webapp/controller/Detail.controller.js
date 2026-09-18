sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, MainLocalMDL, sPernr, CreateFormLocalMDL, AnnextureModel, RefId, sRefNum, RefNum, Status, oServiceModel;
        return Controller.extend("zlegalcompapr.controller.Detail", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("Detail").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                // Display Model
                CreateFormLocalMDL = new JSONModel();
                this.getView().setModel(CreateFormLocalMDL, "CreateFormLocalMDL");
                CreateFormLocalMDL.setSizeLimit("10000");

                this.RefId = oEvent.getParameter('arguments').RefNo;
                // this.getView().getModel("oGlobalModel").setProperty("/RefNum", RefId);

                // Attachment 

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();
                var HeaderMDL = new JSONModel();
                this.getView().setModel(HeaderMDL, "HeaderMDL");
                var oTableMDL = new JSONModel([]);
                this.getView().setModel(oTableMDL, "oTableMDL");



                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                that.getView().setModel(AttachModel, "AttachModel");
                var oAttachMDL = new sap.ui.model.json.JSONModel();
                oAttachMDL.setData([]);
                that.getView().setModel(oAttachMDL, "oAttachMDL");

                this.sRefNum = decodeURIComponent(this.RefId);

                var oBackEndModel = this.getOwnerComponent().getModel();
                this._fnAPICall();
                this._fnTransaction();
                //this._fnAttachment();
            },

            _fnAttachment: function () {
                //var RefNo="";
                // this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/InspletterSet(RefNo='" + this.RefId + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            var oArry = [];
                            oArry.push(oData);
                            this.getView().getModel("AttachModel").setProperty("/", oData);
                        }

                    }.bind(this)
                    // error: function (error, response) {
                    //     //this.getView().setBusy(false);

                    //     this.getView().getModel("HeaderMDL").setProperty("/", []);
                    //     var oMes = "Something went wrong while fetching the data,Please try again";
                    //     if (!!error.responseText) {
                    //         var oText = JSON.parse(error.responseText);
                    //         if (!!oText.error) {
                    //             oMes = oText.error.message.value
                    //         }
                    //     }

                    //     MessageBox.error(oMes);
                    // }.bind(this)
                });
            },
            _fnTransaction: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("RefNo", sap.ui.model.FilterOperator.EQ, this.sRefNum));
                //var RefNo="";
                // this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/TransactionSet", {
                    filters: aFilters,
                    success: function (oData, response) {
                        //   this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("oTableMDL").setProperty("/", oData.results);

                        }

                    }.bind(this),
                    error: function (error, response) {
                        //this.getView().setBusy(false);

                        this.getView().getModel("HeaderMDL").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }

                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },
            _fnAPICall: function () {
                var sPernr;
                //  var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);
                // sPernr = "25265";
                //var RefNo="";
                // this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/ApprHeaderSet(RefNo='" + this.RefId + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            Status = oData.ApproverHoStatus;
                            oData.MonYearClone = new Date(oData.MonthYear);
                            this.getView().getModel("HeaderMDL").setProperty("/", oData);
                            this.fnButtonVisibility();
                            this._fnAttachment();


                        }

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);

                        this.getView().getModel("HeaderMDL").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }

                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            fnButtonVisibility: function () {

                if (Status == "PENDING") {
                    this.getView().byId("idBtnApprove").setEnabled(true);
                    this.getView().byId("idBtnReject").setEnabled(true);
                }
                else {
                    this.getView().byId("idBtnReject").setEnabled(false);
                    this.getView().byId("idBtnApprove").setEnabled(false);

                }
            },

            onPressPreview: function () {
                //     var sPernr;
                //     var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //    sPernr = fnGetuser.substring(2, 7);
                //   // sPernr = "25265";
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                window.open("/sap/opu/odata/sap/ZLG_GW_INSPECTION_MOD_SRV/AttachmentSet(RefNo='" + this.RefId + "')/$value");
            },

            _fAttachSuccess: function (oData, response) {
            },


            onUploadSignedLetter: function (oEvent) {

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "zlabourlawsreq.Fragment.AdvanceAttachment",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();
            },

            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();


                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                oModelData.Attachments = []; //Not allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },
            onPressCancelAttachment: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.removeAllItems();
                this._AttacmentDialog.close();
            },

            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },


            onattachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                window.open(obj.URI);
            },
            onAttachItemOpen: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                window.open("/sap/opu/odata/sap/ZLG_GW_INSPECTION_MOD_SRV/InspletterSet(RefNo='" + this.RefId + "')/$value");

            },

            onDeleteFileItem: function (oEvent) {
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                // var oRefNo = encodeURIComponent(sObj.RefNo);
                oBackEndModel.remove("/InspletterSet(RefNo='" + this.RefId + "')",{
                    success: (that._fGetSignedLetterDelete)
                });
            },     

            onPressOkAttachment: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                var p = 0;
                // Header Slug
                var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                // oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                var that = this;
                var i = this.getView().getModel();
                var c = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: i.getSecurityToken()
                });
                this.token = c.getProperty("value");

                this.slug = RefNum + "|" + oModelData.Attachments.FileName;
                var e = {
                    "x-csrf-token": this.token,
                    slug: this.slug
                };
                // sap.ui.core.BusyIndicator.show(0);
                jQuery.ajax({
                    type: "POST",
                    url: oServiceModel.sServiceUrl + "/AttachmentSet",
                    headers: e,
                    cache: false,
                    contentType: false,
                    processData: false,
                    data: data,
                    async: true,
                    success: function (e) {
                        // p++;
                        // if (iLength === p) {
                        //     sap.ui.core.BusyIndicator.hide();
                        //     oModelData.Attachments = [];
                        //     // MessageToast.show("Uploaded successfully");
                        // }
                        that.getView().getModel("AttachModel").setData([]);
                        that.oupload = true;
                        sap.m.MessageBox.success("Uploaded successfully");

                    },
                    error: function (error, response) {
                        sap.m.MessageBox.error("File not uploaded !! Connect with technical team.");


                    }
                });
                // }
            },


            // new
            onPressAdd: function () {
                var oTableModel = this.getView().getModel("oTableMDL");
                var oTableData = oTableModel.getProperty("/");
                var oIndx = oTableData.length - 1;
                if (oTableData.length == '0') {
                    var oSrNo = "1";
                } else {
                    var oSrNo = parseInt(oTableData[oIndx].ZserialNo) + 1;
                }
                oTableData.push({
                    "ZserialNo": oSrNo.toString(),
                    "Ztransaction": "",
                    "InstanceDate": null,
                    "DeviationOccur": "",
                    "Justification": "",
                    "FollowupAction": ""
                });
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);
            },

            onPressDelete: function (oEvent) {
                var oTableModel = this.getView().getModel("oTableMDL");
                var oTableData = oTableModel.getProperty("/");
                var oSelectedIndx = parseInt(oEvent.getSource().getParent().getBindingContext('oTableMDL').getPath().split('/')[1]);
                var lastIndx = parseInt(oTableData.length - 1);
                var i = oSelectedIndx + 1;
                for (i; i <= lastIndx; i++) {
                    oTableData[i].ZserialNo = (parseInt(oTableData[i].ZserialNo) - 1).toString();
                }
                oTableData.splice(oSelectedIndx, 1);
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);


            },
            onDateChange: function (oEvt) {
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");

                }

            },

            OnFromDateChange: function (oEvt) {
                this.getView().byId("idToDate").setValue('');
                var oFromDate = oEvt.getSource().getDateValue();
                this.getView().getModel("oMDL").setProperty("/oFromDate", oFromDate);
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");
                }


            },

            onMonthChange: function (oEvt) {
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");

                }



            },

            OnToDateChange: function (oEvt) {
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");

                }
            },
            fnValidateError: function () {
                var oMesg = "";
                if (this.getView().byId("idFromDate").getValue() == "") {
                    oMesg = oMesg + "Please Fill the From Date" + "\n";

                }
                if (this.getView().byId("idToDate").getValue() == "") {
                    oMesg = oMesg + "Please Fill the To Date" + "\n";

                }



                return oMesg;
            },
            _fnMonth: function (oVal) {
                switch (oVal) {
                    case 0:
                        return "January";
                        break;
                    case 1:
                        return "February";
                        break;
                    case 2:
                        return "March";
                        break;
                    case 3:
                        return "April";
                        break;
                    case 4:
                        return "May";
                        break;
                    case 5:
                        return "June";
                        break;
                    case 6:
                        return "July";
                        break;
                    case 7:
                        return "August";
                        break;
                    case 8:
                        return "September";
                        break;
                    case 9:
                        return "October";
                        break;
                    case 10:
                        return "November";
                        break;
                    case 11:
                        return "December";
                        break;
                }
            },

            onPressApprove: function () {
                var that = this;

                var oUpload = this.getView().byId('UploadCollection');
                var oMsg = "Request Approved succesfully";
                var oPayload = this.getView().getModel("HeaderMDL").getProperty("/");
                var oTableModel = this.getView().getModel("oTableMDL");
                var oTableData = oTableModel.getProperty("/");

                // oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
                delete oPayload.MonYearClone;
                oPayload.ApproverHoStatus = "APPROVED";
                oPayload.TransactionNav = oTableData;
                oTableModel.refresh(true);
                this.getView().setBusy(true);
                this.getView().getModel().create("/ApprHeaderSet", oPayload, {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                            that._uploadAttachments(oMsg);
                        } else {
                            sap.m.MessageBox.success(
                                "Request Approved succesfully", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.getOwnerComponent().getRouter().navTo("Main");
                                    }
                                }
                            }
                            );
                        }
                        // this._fnAPICall();

                    }.bind(this),

                    error: function (error, response) {
                        // sap.m.MessageToast.show("error");
                        this.getView().setBusy(false);
                        this._fnAPICall();
                        //this._onObjectMatched();
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)

                });
            },

            //   onPressReject: function () {
            //       var oValid = this.fnValidateError();
            //       if (oValid !== "") {
            //           MessageBox.error(oValid);
            //           return false;
            //       }
            //       var that=this;
            //       var oUpload = this.getView().byId('UploadCollection');
            //       var oMsg="Request Rejected succesfully";
            //       var oPayload = this.getView().getModel("HeaderMDL").getProperty("/");
            //       var oTableModel = this.getView().getModel("oTableMDL");
            //       var oTableData = oTableModel.getProperty("/");
            //       for (let i = 0; i < oTableData.length; i++) {
            //           var TableRow = oTableData[i];
            //           if (TableRow.DeviationOccur == "" ||
            //               TableRow.Ztransaction == '' ||
            //               TableRow.Justification == ''||         
            //               TableRow.FollowupAction == '' ||         
            //               TableRow.InstanceDate == null) {  //InstanceDate
            //               var sMessage = "Please enter mandatory fields.";
            //               var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
            //                   .length;
            //               sap.m.MessageBox.error(sMessage, {
            //                   styleClass: bCompact ? "sapUiSizeCompact" : "",
            //               });
            //               return;
            //           }


            //       }

            //       oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
            //       delete oPayload.MonYearClone;
            //        oPayload.ApproverHoStatus = "REJECTED";
            //        oPayload.TransactionNav = oTableData;
            //        oTableModel.refresh(true);
            //        this.getView().setBusy(true);
            //        this.getView().getModel().create("/ApprHeaderSet", oPayload, {
            //            success: function (oData, response) {
            //                this.getView().setBusy(false);
            //                if (oUpload.getItems().length > 0){
            //                  MessageToast.show("Uploading Attachment");

            //                  that._uploadAttachments(oMsg);

            //                  }else{

            //                     sap.m.MessageBox.success(
            //                         "Request Rejected succesfully", {
            //                         title: "Information",
            //                         actions: [sap.m.MessageBox.Action.OK],
            //                         onClose: function (oAction) {
            //                             if (oAction === "OK") {
            //                                 that.getOwnerComponent().getRouter().navTo("Main");
            //                             }
            //                         }
            //                     }
            //                     );                          
            //                     }                     

            //           }.bind(this),

            //           error: function (error, response) {
            //               // sap.m.MessageToast.show("error");
            //               this.getView().setBusy(false);
            //               this._fnAPICall();
            //               var oMes = "Something went wrong while fetching the data,Please try again";
            //               if (!!error.responseText) {
            //                   var oText = JSON.parse(error.responseText);
            //                   if (!!oText.error) {
            //                       oMes = oText.error.message.value
            //                   }
            //               }
            //               MessageBox.error(oMes);
            //           }.bind(this)

            //       });
            //   },

            //Reject Button
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Legal Compliance Form',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Legal Compliance Form',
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

                var oPayload = this.getView().getModel("HeaderMDL").getData();
                var oTableModel = this.getView().getModel("oTableMDL").getData();
                oPayload.TransactionNav = oTableModel;
                delete oPayload.MonYearClone;



                oPayload.ApproverHoStatus = "REJECTED";
                oPayload.ApproverComments = rejecttxt;

                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);

                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/ApprHeaderSet", oPayload, {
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
                            that.getOwnerComponent().getRouter().navTo("Main");
                        }
                    }
                });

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

            //Attachments
            onBeforeUploadStarts: function (oEvent) {

                var oModel = this.getView().getModel("HeaderMDL");
                // var sPernr = oModel.getProperty("/Pernr");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this.getOwnerComponent().getModel().getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");

                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: this.RefId
                    //value: sPernr + "|" + this.getView().getModel("CreateLocalMDL").getProperty("/RequestId") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },
            _uploadAttachments: function (oMsg) {
                var that = this,
                    oFlag = 0,
                    sID = this.getView().byId('UploadCollection');
                //sID.setUploadUrl();

                // sap.ui.core.BusyIndicator.show();
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    // sap.ui.core.BusyIndicator.hide();                    
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            MessageBox.success(oMsg);
                        } else {
                            MessageBox.success(oMsg);
                        }
                        //sID.setItems([]);


                    }

                });
                sID.upload();

            },

            
        });
    });
