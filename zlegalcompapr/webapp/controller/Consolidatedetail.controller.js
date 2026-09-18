sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, oServiceModel,Status;
        return Controller.extend("zlegalcompapr.controller.Consolidatedetail", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("Consolidatedetail").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var oMDL = new JSONModel();
                this.getView().setModel(oMDL, "oMDL");
                var oDate = new Date();
                var HeaderMDL = new JSONModel();
                this.getView().setModel(HeaderMDL, "HeaderMDL");

                this.getView().getModel("oMDL").setProperty("/oDate", oDate);
                this.RefId = oEvent.getParameter('arguments').RefNo;
                this.sRefNum = decodeURIComponent(this.RefId);

                var obj = {
                    "Attachments": []
                };

                that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", false);

                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                that.getView().setModel(AttachModel, "AttachModel");

                this._fnAPICall();
                //this._fnAttachment();
                
            },

            _fnAPICall: function () {
                // var sPernr;
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //      sPernr = fnGetuser.substring(2, 7);
                // sPernr = "25265";
                // this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/ConsolidateSet(RefNo='" + this.RefId + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("HeaderMDL").setProperty("/", oData);
                            //oData.MonYearClone = new Date(oData.MonthYear);
                            Status = oData.ApproverHoStatus;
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

                        sap.m.MessageBox.error(oMes);
                    }.bind(this)
                });
            },
          

            fnButtonVisibility: function () {
                if (Status == "PENDING") {
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                    this.getView().byId("idBtnSave").setEnabled(false);
                }

                if(Status == "APPROVED") {
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                    this.getView().byId("idBtnSave").setEnabled(false);
                }
                if(Status == "REJECTED")
                {
                    this.getView().byId("idBtnSubmit").setEnabled(true);
                    this.getView().byId("idBtnSave").setEnabled(true);
                    that.getView().getModel("oGlobalModel").setProperty("/ApproverComment1", true);
                }
                if(Status == "DRAFT")
                {
                    this.getView().byId("idBtnSubmit").setEnabled(true);
                    this.getView().byId("idBtnSave").setEnabled(true);
                }
            },
            AttachmentIcon: function (oVal) {
                if (!!oVal) {
                    switch (oVal) {
                        case "application/pdf":
                            return "sap-icon://pdf-attachment";
                            break;
                        case "image/jpeg":
                            return "sap-icon://attachment-photo";
                        case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                        case "application/vnd.ms-excel":
                        case "text/csv":
                            return "sap-icon://excel-attachment"
                            break;
                        case "application/msword":
                            return "sap-icon://doc-attachment";
                            break;
                        default:
                            return "sap-icon://documents";
                    }
                }
            },
            myFormatter:function(oVal){
                if(oVal=="APPROVED"){
                    return true;
                }else{
                    return false;
                }

            },
            _fnAttachment: function () {
                this.getOwnerComponent().getModel().read("/ConsLetterSet(RefNo='" + this.RefId + "')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            var oArry=[];
                            oArry.push(oData);
                            this.getView().getModel("AttachModel").setProperty("/", oArry);
                        }

                    }.bind(this)
                    // error: function (error, response) {
                    //     this.getView().setBusy(false);

                    //     this.getView().getModel("HeaderMDL").setProperty("/", []);
                    //     var oMes = "Something went wrong while fetching the data,Please try again";
                    //     if (!!error.responseText) {
                    //         var oText = JSON.parse(error.responseText);
                    //         if (!!oText.error) {
                    //             oMes = oText.error.message.value
                    //         }
                    //     }

                    //     sap.m.MessageBox.error(oMes);
                    // }.bind(this)
                });
            },


            fnValidateError: function () {
                var oMesg = "";
                var ocircnum2 = this.getView().byId("idCircnum2").getValue();
                // var oNoOfOfficers = this.getView().byId("idNoOfOff").getValue();
                // var oTransferred = this.getView().byId("idTransferred").getValue();
                // var oSuperanuuation = this.getView().byId("idSuperanuuation").getValue();
                var oCircularNum1 = this.getView().byId("idCircularNum1").getValue();
                if (ocircnum2 == '' || oCircularNum1 == "") {
                    var oMesg = oMesg + "Please Fill all the Mandatory fields" + "\n";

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

            onPressSubmit: function () {
                // var that = this;
                var oMsg;
                var oValid = that.fnValidateError();
                if (oValid !== "") {
                    sap.m.MessageBox.error(oValid);
                    return false;
                }
                var oTableModel = this.getView().getModel("HeaderMDL");
                var oPayload = oTableModel.getProperty("/");
                // oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
                //delete oPayload.MonYearClone;
                var oUpload = this.getView().byId('UploadCollection');
                oPayload.ApproverHoStatus = "PENDING";
                oPayload.ConsolidateToConsLetter = {};
                this.getView().setBusy(true);
                this.getView().getModel().create("/ConsolidateSet", oPayload, {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                           // that.onStartUpload();
                        } else {
                            sap.m.MessageBox.success(
                                "Request Submited succesfully", {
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

            onDateChange: function (oEvt, skey) {
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");

                }
            },

            onPressPreview: function () {
                // sPernr = "25265";
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                window.open("/sap/opu/odata/sap/ZLG_GW_INSPECTION_MOD_SRV/ConsAttachmentSet(RefNo='" + this.RefId + "')/$value");
            },
            onAttachItemOpen: function () {
                // sPernr = "25265";
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                window.open("/sap/opu/odata/sap/ZLG_GW_INSPECTION_MOD_SRV/ConsLetterSet(RefNo='" + this.RefId + "')/$value");
            },

            onDeleteFileItem: function (oEvent) {
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                // var oRefNo = encodeURIComponent(sObj.RefNo);
                oBackEndModel.remove("/ConsLetterSet(RefNo='" + this.RefId + "')",{
                    success: (that._fGetSignedLetterDelete)
                });
            },  

            
            _fGetSignedLetterDelete: function(){
                that.getView().getModel("AttachModel").setData([]);
                that.getView().getModel("AttachModel").updateBindings();
            },
            
            onUploadComplete:function(oEvent){
               // sap.m.MessageBox.success("File Uploaded");
                this._fnAttachment();

            },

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
                    //value:this.RefId
                    value: this.RefId + "|" + oFileName 
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },
            onPressSave: function () {
                var that = this;
                var oValid = that.fnValidateError();
                if (oValid !== "") {
                    sap.m.MessageBox.error(oValid);
                    return false;
                }
                var oTableModel = this.getView().getModel("HeaderMDL");
                var oPayload = oTableModel.getProperty("/");
              // oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
               // delete oPayload.MonYearClone;
                var oUpload = this.getView().byId('UploadCollection');
                oPayload.ApproverHoStatus = "DRAFT";
                oPayload.ConsolidateToConsLetter = {};
                this.getView().setBusy(true);
                this.getView().getModel().create("/ConsolidateSet", oPayload, {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                           // that._uploadAttachments(oMsg);
                        } else {
                            sap.m.MessageBox.success(
                                "Request Saved succesfully", {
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
            }
        });
    });
