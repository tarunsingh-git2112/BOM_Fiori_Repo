sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztrmgtapp/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/NumberFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, NumberFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        var that, LFCEncashData, edit, a, RefReqid, AppType, sPernr, sReqId, sReqId, sOthersPernr, PMDL, DependentsMDL, LFCEncash2DetailsMDL, CoPassengerMDL, LFCEncashHeaderMDL, LFCEncashDetailsMDL, ParticularMDL, AttachmentMDL, EncashmentToDependentMDL, HeaderAttachMDL, RequestIDMDL, oServiceModel, oModel, excelContent, oModelData, SubTourTypeMDL, TourType, successMsg, actionButtonId, maxSanctionAmt, tourtype;

        var commentsRequired, actionStatus, actionStatusText, commentsTitle;
        return BaseController.extend("ztrmgtapp.controller.LFCEncashment", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LFCEncashment').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("LfcLtc");
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                LFCEncashHeaderMDL = new JSONModel([]);
                this.getView().setModel(LFCEncashHeaderMDL, "LFCEncashHeaderMDL");

                LFCEncashDetailsMDL = new JSONModel([]);
                this.getView().setModel(LFCEncashDetailsMDL, "LFCEncashDetailsMDL");

                LFCEncash2DetailsMDL = new JSONModel([]);
                this.getView().setModel(LFCEncash2DetailsMDL, "LFCEncash2DetailsMDL");

                ParticularMDL = new JSONModel([]);
                this.getView().setModel(ParticularMDL, "ParticularMDL");

                PMDL = new JSONModel([]);
                this.getView().setModel(PMDL, "PMDL");

                EncashmentToDependentMDL = new JSONModel([]);
                this.getView().setModel(EncashmentToDependentMDL, "EncashmentToDependentMDL");

                DependentsMDL = new JSONModel([]);
                this.getView().setModel(DependentsMDL, "DependentsMDL");

                CoPassengerMDL = new JSONModel([]);
                this.getView().setModel(CoPassengerMDL, "CoPassengerMDL");

                AttachmentMDL = new JSONModel([]);
                this.getView().setModel(AttachmentMDL, "AttachmentMDL");

                HeaderAttachMDL = new JSONModel([]);
                this.getView().setModel(HeaderAttachMDL, "HeaderAttachMDL");

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                sPernr = oEvent.getParameter('arguments').PfNo;
                sReqId = oEvent.getParameter('arguments').RequestId;
                // sPernr = "16987";
                sOthersPernr = "";

                AppType = "Encashment";

                that.getView().byId("idCoPssngr").setVisible(false);

                that.getView().byId("idCheckBoxlDeclar").setSelected(true);

                that.getView().byId("idBtnRecommend").setVisible(false);
                that.getView().byId("idBtnVerify").setVisible(false);
                that.getView().byId("idBtnSanction").setVisible(false);

                var oBackEndModel = this.getOwnerComponent().getModel("TravelApprService");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {

                    success: (that._fGetLFCEncashHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var Model = this.getView().getModel("ParticularMDL").getData();
                Model.push({
                    particulars: "LTC / LFC Current Block",
                    startDate: "",
                    endDate: ""
                });
                Model.push({
                    particulars: "Last Availed Block",
                    startDate: "",
                    endDate: ""
                });
                Model.push({
                    particulars: "Current Block Applied",
                    startDate: "",
                    endDate: ""
                });
                Model.push({
                    particulars: "Extension for Current Block",
                    startDate: "",
                    endDate: ""
                });
                this.getView().getModel("ParticularMDL").setData(Model);

            },

            _fGetLFCEncashHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LFCEncashHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("LFCEncashHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("LFCEncashHeaderMDL").setProperty("/Pernr", HeaderPF);

                if (oData.IsHandicapped == "X") {
                    that.getView().byId("idCoPssngr").setVisible(true);
                }
                else {
                    that.getView().byId("idCoPssngr").setVisible(false);
                }

                that._getLFCEncashDetails();

            },

            _getLFCEncashDetails: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("TravelApprService");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {

                    oBackEndModel.read("/EncashmentSet(Pernr='" + sOthersPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "EncashmentToHeader,EncashmentToDependent,EncashmentToAttachment"
                        },
                        success: (that._fGetLFCEncashDetails2Success),
                        error: (that._fBackEndInvocationError)
                    });

                } else {

                    oBackEndModel.read("/EncashmentSet(Pernr='" + sPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "EncashmentToHeader,EncashmentToDependent,EncashmentToAttachment"
                        },
                        success: (that._fGetLFCEncashDetails2Success),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            // _fGetLFCEncashDetailsSuccess: function (oData) {
            //     a = [];
            //     sap.ui.core.BusyIndicator.hide();
            //     that.getView().getModel("LFCEncashDetailsMDL").setData(oData);

            //     for (var i = 0; i < ParticularMDL.oData.length; i++) {
            //         if (ParticularMDL.oData[i].particulars == "LTC / LFC Current Block") {
            //             ParticularMDL.oData[i].startDate = oData.LfcCurStartDat;
            //             ParticularMDL.oData[i].endDate = oData.LfcCurEndDat;
            //         } else if (ParticularMDL.oData[i].particulars == "Last Availed Block") {
            //             ParticularMDL.oData[i].startDate = oData.LfcLastAvStDat;
            //             ParticularMDL.oData[i].endDate = oData.LfcLastAvEdDat;
            //         } else if (ParticularMDL.oData[i].particulars == "Current Block Applied") {
            //             ParticularMDL.oData[i].startDate = oData.CurApplStartDat;
            //             ParticularMDL.oData[i].endDate = oData.CurApplEndDat;
            //         } else if (ParticularMDL.oData[i].particulars == "Extension for Current Block") {
            //             ParticularMDL.oData[i].startDate = oData.ExtCurrAppBlStartD;
            //             ParticularMDL.oData[i].endDate = oData.ExtCurrAppBlEndD;
            //         }
            //     }
            //     that.getView().getModel("PMDL").setData(ParticularMDL.oData);

            //     if (oData.ReqDep.results.length > 0) {
            //         for (var i = 0; i < oData.ReqDep.results.length; i++) {
            //             if (oData.ReqDep.results[i].SrNo == "99") {
            //                 that.getView().byId("idCoPssngr").setVisible(true);
            //                 var Model = that.getView().getModel("CoPassengerMDL").getData();
            //                 Model.push({
            //                     Reqid: oData.ReqDep.results[i].Reqid,
            //                     Pernr: sPernr,
            //                     SrNo: oData.ReqDep.results[i].SrNo,
            //                     DependentsName: oData.ReqDep.results[i].DependentsName,
            //                     Relationship: oData.ReqDep.results[i].Relationship,
            //                     Age: oData.ReqDep.results[i].Age,
            //                     AppType: AppType,
            //                     URL: oData.ReqDep.results[i].URL,
            //                     Income: oData.ReqDep.results[i].Income
            //                 });
            //                 that.getView().getModel("CoPassengerMDL").setData(Model);
            //                 a.push(Model[Model.length - 1]);
            //                 // that.getView().getModel("EncashmentToDependentMDL").setData(CoPassengerMDL.oData);
            //                 CoPassengerMDL.refresh();
            //             }
            //             else {
            //                 var Model = that.getView().getModel("DependentsMDL").getData();
            //                 Model.push({
            //                     Reqid: oData.ReqDep.results[i].Reqid,
            //                     Pernr: sPernr,
            //                     SrNo: oData.ReqDep.results[i].SrNo,
            //                     DependentsName: oData.ReqDep.results[i].DependentsName,
            //                     Relationship: oData.ReqDep.results[i].Relationship,
            //                     Age: oData.ReqDep.results[i].Age,
            //                     AppType: AppType,
            //                     URL: oData.ReqDep.results[i].URL,
            //                     Income: oData.ReqDep.results[i].Income
            //                 });
            //                 that.getView().getModel("DependentsMDL").setData(Model);
            //                 a.push(Model[Model.length - 1]);
            //                 // that.getView().getModel("EncashmentToDependentMDL").setData(DependentsMDL.oData);
            //                 DependentsMDL.refresh();
            //             }
            //         }
            //         that.getView().getModel("EncashmentToDependentMDL").setData(a);

            //     }


            //     if (oData.ReqAttach.results.length > 0) {
            //         for (var i = 0; i < oData.ReqAttach.results.length; i++) {
            //             var Model = that.getView().getModel("AttachmentMDL").getData();
            //             Model.push({
            //                 AppType: AppType,
            //                 Erdat: oData.ReqAttach.results[i].Erdat,
            //                 Ernam: oData.ReqAttach.results[i].Ernam,
            //                 FileName: oData.ReqAttach.results[i].FileName,
            //                 MimeType: oData.ReqAttach.results[i].MimeType,
            //                 Reqid: oData.ReqAttach.results[i].Reqid,
            //                 Pernr: oData.ReqAttach.results[i].Pernr,
            //                 SrNo: oData.ReqAttach.results[i].SrNo,
            //                 URL: oData.ReqAttach.results[i].URL,
            //                 Value: oData.ReqAttach.results[i].Value
            //             });
            //             that.getView().getModel("AttachmentMDL").setData(Model);
            //             AttachmentMDL.refresh();
            //         }

            //     }

            //     if (oData.SpouseWorkBom == "00000000") {
            //         that.getView().byId("idPrevLeav2").setVisible(false);
            //         that.getView().getModel("LFCEncashDetailsMDL").setProperty("/SpouseWork", "No");
            //     }


            // },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            handleLinkDependentPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("DependentsMDL").getObject();
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("CoPassengerMDL").getObject();
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkEncashPress: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.LFCEncash2DetailsMDL.oData.Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            // not in use
            onDownmloadDepAttch: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("DependentsMDL").getObject();
                window.open(obj.URL);

                // var str = oEvent.getSource().getBindingContext('oModel').getPath();
                // str = str.substring(str.length - 1, str.length);
                // var index = parseInt(str);
                // var URL = this.PfcMDL.DependentsFrntend[index].URL;

                // var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;

                // URL = sServiceURL + URL;
                // window.open(URL);
            },

            // not in use
            onDownmloadCoppsnrAttch: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("CoPassengerMDL").getObject();
                window.open(obj.URL);

                // var str = oEvent.getSource().getBindingContext('oModel').getPath();
                // str = str.substring(str.length - 1, str.length);
                // var index = parseInt(str);
                // var URL = this.PfcMDL.DependentsFrntend[index].URL;

                // var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;

                // URL = sServiceURL + URL;
                // window.open(URL);
            },

            // not in use
            onDownmloadLFCAttch: function (oEvent) {
                var obj = HeaderAttachMDL.oData;
                window.open(obj.URL);

                // var str = oEvent.getSource().getBindingContext('oModel').getPath();
                // str = str.substring(str.length - 1, str.length);
                // var index = parseInt(str);
                // var URL = this.PfcMDL.DependentsFrntend[index].URL;

                // var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;

                // URL = sServiceURL + URL;
                // window.open(URL);
            },

            _fGetLFCEncashDetails2Success: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LFCEncash2DetailsMDL").setData(oData);

                for (var i = 0; i < ParticularMDL.oData.length; i++) {
                    if (ParticularMDL.oData[i].particulars == "LTC / LFC Current Block") {
                        ParticularMDL.oData[i].startDate = oData.LfcCurStartDat;
                        ParticularMDL.oData[i].endDate = oData.LfcCurEndDat;
                    } else if (ParticularMDL.oData[i].particulars == "Last Availed Block") {
                        ParticularMDL.oData[i].startDate = oData.LfcLastAvStDat;
                        ParticularMDL.oData[i].endDate = oData.LfcLastAvEdDat;
                    } else if (ParticularMDL.oData[i].particulars == "Current Block Applied") {
                        ParticularMDL.oData[i].startDate = oData.CurApplStartDat;
                        ParticularMDL.oData[i].endDate = oData.CurApplEndDat;
                    } else if (ParticularMDL.oData[i].particulars == "Extension for Current Block") {
                        ParticularMDL.oData[i].startDate = oData.ExtCurrAppBlStartD;
                        ParticularMDL.oData[i].endDate = oData.ExtCurrAppBlEndD;
                    }
                }
                that.getView().getModel("PMDL").setData(ParticularMDL.oData);

                var arr2 = [];
                if (oData.EncashmentToDependent.results.length > 0) {
                    for (var i = 0; i < oData.EncashmentToDependent.results.length; i++) {
                        if (oData.EncashmentToDependent.results[i].SrNo == "99") {
                            // that.getView().byId("idCoPssngr").setVisible(true);
                            var arr1 = [];
                            arr1.push(oData.EncashmentToDependent.results[i]);
                            that.getView().getModel("CoPassengerMDL").setData(arr1);
                        }
                        else {
                            arr2.push(oData.EncashmentToDependent.results[i]);
                            that.getView().getModel("DependentsMDL").setData(arr2);
                        }
                    }
                }

                if (oData.EncashmentToAttachment.results.length > 0) {
                    for (var i = 0; i < oData.EncashmentToAttachment.results.length; i++) {
                        if (oData.EncashmentToAttachment.results[i].SrNo == "0") {
                            // var arr3 = [];
                            // arr3.push(oData.EnchashAttachment.results[i]);
                            that.getView().getModel("HeaderAttachMDL").setData(oData.EncashmentToAttachment.results[i]);
                            // HeaderAttachMDL.refresh();
                            LFCEncash2DetailsMDL.oData.Attach = {};
                            LFCEncash2DetailsMDL.oData.Attach.FileName = oData.EncashmentToAttachment.results[i].FileName;
                            LFCEncash2DetailsMDL.oData.Attach.MimeType = oData.EncashmentToAttachment.results[i].MimeType;
                            LFCEncash2DetailsMDL.oData.Attach.Value = oData.EncashmentToAttachment.results[i].Value;
                        }
                    }
                }

                if (oData.EncashmentToAttachment.results.length > 0) {
                    for (var i = 0; i < oData.EncashmentToAttachment.results.length; i++) {
                        var arr3 = [];
                        arr3.push(oData.EncashmentToAttachment.results[i]);
                        that.getView().getModel("AttachmentMDL").setData(arr3);
                        AttachmentMDL.refresh();
                    }

                }

                if (oData.SpouseWorkBom == "00000000") {
                    that.getView().byId("idPrevLeav2").setVisible(false);
                    that.getView().getModel("LFCEncashDetailsMDL").setProperty("/SpouseWork", "No");
                }

                that.getView().getModel("LFCEncashDetailsMDL").setProperty("/ApplicationFor", oData.ApplicationFor);
                that.getView().byId("idCheckBoxlDeclar").setSelected(true);

                var loginuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                loginuser = loginuser.substring(2);
                if (oData.CurrentApproverLevel == "1" && loginuser == oData.Approver1.substring(3,8)) {
                    that.getView().byId("idBtnRecommend").setVisible(true);
                    that.getView().byId("idReturnBtn").setVisible(true);
                    that.getView().byId("idRejectBtn").setVisible(true);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                }
                else if (oData.CurrentApproverLevel == "2" && loginuser == oData.Approver2.substring(3,8)) {
                    that.getView().byId("idBtnVerify").setVisible(true);
                    that.getView().byId("idReturnBtn").setVisible(true);
                    that.getView().byId("idRejectBtn").setVisible(true);
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                }
                else if (oData.CurrentApproverLevel == "3" && loginuser == oData.Approver3.substring(3,8)) {
                    that.getView().byId("idBtnSanction").setVisible(true);
                    that.getView().byId("idReturnBtn").setVisible(true);
                    that.getView().byId("idRejectBtn").setVisible(true);
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                } else {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idReturnBtn").setVisible(false);
                    that.getView().byId("idRejectBtn").setVisible(false);

                }
                if (oData.CurrentApproverLevel == "") {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idReturnBtn").setVisible(false);
                    that.getView().byId("idRejectBtn").setVisible(false);

                }

                if (oData.Approver1Comments != "") {
                    that.getView().byId("ApprCommentId").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId").setVisible(false);
                }

                if (oData.Approver2Comments != "") {
                    that.getView().byId("ApprCommentId2").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId2").setVisible(false);
                }


                if (oData.Approver3Comments != "") {
                    that.getView().byId("ApprCommentId3").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId3").setVisible(false);
                }


                // if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "S" || that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "X") {
                //     that.getView().byId("idBtnRecommend").setVisible(false);
                //     that.getView().byId("idBtnSanction").setVisible(false);
                //     that.getView().byId("idReturnBtn").setVisible(false);
                //     that.getView().byId("idRejectBtn").setVisible(false);
                // }
                // else {
                //     that.getView().byId("idBtnRecommend").setVisible(true);
                //     that.getView().byId("idBtnSanction").setVisible(true);
                //     that.getView().byId("idReturnBtn").setVisible(true);
                //     that.getView().byId("idRejectBtn").setVisible(true);
                // }

                // if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "R") {
                //     if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/RaPernr")) {
                //         that.getView().byId("idBtnRecommend").setVisible(false);
                //         that.getView().byId("idBtnSanction").setVisible(false);
                //         that.getView().byId("idReturnBtn").setVisible(false);
                //         that.getView().byId("idRejectBtn").setVisible(false);
                //     }
                //     else {
                //         that.getView().byId("idBtnRecommend").setVisible(true);
                //         that.getView().byId("idBtnSanction").setVisible(true);
                //         that.getView().byId("idReturnBtn").setVisible(true);
                //         that.getView().byId("idRejectBtn").setVisible(true);
                //     }
                //     if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/SaPernr")) {
                //         that.getView().byId("idBtnRecommend").setVisible(false);
                //         that.getView().byId("idBtnSanction").setVisible(false);
                //         that.getView().byId("idReturnBtn").setVisible(false);
                //         that.getView().byId("idRejectBtn").setVisible(false);
                //     }
                //     else {
                //         that.getView().byId("idBtnRecommend").setVisible(true);
                //         that.getView().byId("idBtnSanction").setVisible(true);
                //         that.getView().byId("idReturnBtn").setVisible(true);
                //         that.getView().byId("idRejectBtn").setVisible(true);
                //     }
                // }


                LFCEncash2DetailsMDL.refresh();
            },

            // onvalidate: function () {
            //     var ValidateFlag = false;

            //     if (this.getView().getModel("LFCEncash2DetailsMDL").getProperty("/SanctionedAmt") > this.getView().getModel("LFCEncash2DetailsMDL").getProperty("/TotalAmt")) {
            //         ValidateFlag = true;
            //         this.getView().getModel("LFCEncash2DetailsMDL").setProperty("/SanctionedAdvncAmt", "");
            //         var msg = "Sanctioned Amount cannot be greater than Total Amount";
            //         sap.m.MessageBox.error(msg, {
            //             title: "Error"
            //         });
            //         return false;
            //     }
            //     else if (this.getView().getModel("LFCEncash2DetailsMDL").getProperty("/SanctionedAmt") == "" || (this.getView().getModel("LFCEncash2DetailsMDL").getProperty("/SanctionedAmt") <= 0)) {
            //         ValidateFlag = true;
            //         var msg = "Please enter valid Sanction Amount";
            //         sap.m.MessageBox.error(msg, {
            //             title: "Error"
            //         });
            //         return false;
            //     }
            //     else {
            //         return true;
            //     }

            //     // this.getView().getModel("RequestDetailsMDL").setProperty("/ValidateFlag", ValidateFlag);
            // },

            onPressRecommend: function () {
                // if (this.onvalidate()) {
                actionButtonId = "idBtnRecommend";
                successMsg = "Request has been Recommended";
                actionStatus = "RECOMMEND";
                commentsRequired = false;
                commentsTitle = "Recommend LFC Encashment";
                that.onAtionCommentBox();
                // }
            },

            onPressVerify: function () {
                // if (this.onvalidate()) {
                actionButtonId = "idBtnRecommend";
                successMsg = "Request has been Verified";
                actionStatus = "VERIFY";
                commentsRequired = false;
                commentsTitle = "Verify LFC Encashment";
                that.onAtionCommentBox();
                // }
            },


            onPressSanction: function () {
                // if (this.onvalidate()) {
                actionButtonId = "idBtnSanction";
                successMsg = "Request has been Sanctioned";
                actionStatus = "SANCTION";
                commentsRequired = false;
                commentsTitle = "Sanction LFC Encashment";
                that.onAtionCommentBox();
                // }
            },

            onPressReturnBack: function () {
                // if (this.onvalidate()) {
                actionButtonId = "idReturnBtn";
                successMsg = "Request has been Returned";
                actionStatus = "RETURN";
                commentsRequired = true;
                commentsTitle = "Return LFC Encashment";
                that.onAtionCommentBox();
                // }
            },

            onPressReject: function () {
                // if (this.onvalidate()) {
                actionButtonId = "idRejectBtn";
                successMsg = "Request has been Rejected";
                actionStatus = "REJECT";
                commentsRequired = true;
                commentsTitle = "Reject LFC Encashment";
                that.onAtionCommentBox();
                // }
            },

            onAtionCommentBox: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: commentsTitle,
                    type: 'Message',
                    content: [
                        new Label({
                            text: commentsTitle,
                            labelFor: 'RecommendDialogTextarea'
                        }),
                        new TextArea('RecommendDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add Comments',
                            maxLength: 250,
                            showExceededText: false,
                            required: commentsRequired
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: actionStatus,
                        press: function () {
                            sap.ui.core.BusyIndicator.show(0);
                            self._sAprComments = sap.ui.getCore().byId('RecommendDialogTextarea').getValue();
                            oDialog.close();
                            self.onUpdatecall(actionStatus, self._sAprComments);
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

            onUpdatecall: function (status, comments) {
                // sap.ui.core.BusyIndicator.show(0);

                that.getView().byId(actionButtonId).setEnabled(false);

                LFCEncashData = {};

                LFCEncashData.Pernr = sPernr;
                LFCEncashData.RequestDt = new Date();
                LFCEncashData.Reqid = sReqId;
                LFCEncashData.RequType = "N";
                if (status == "RECOMMEND") {
                    LFCEncashData.Status = "RECOMMEND";
                }
                if (status == "VERIFY") {
                    LFCEncashData.Status = "VERIFIED";
                }
                if (status == "SANCTION") {
                    LFCEncashData.Status = "SANCTIONED";
                }
                if (status == "RETURN") {
                    LFCEncashData.Status = "RETURNED";
                }
                if (status == "REJECT") {
                    LFCEncashData.Status = "REJECTED";
                }
                // LFCEncashData.Status = status;
                LFCEncashData.AppType = "Encashment";
                LFCEncashData.ApplicationForCode = LFCEncash2DetailsMDL.oData.ApplicationForCode;
                LFCEncashData.ApplicationFor = LFCEncashDetailsMDL.oData.ApplicationFor;
                for (var i = 0; i < ParticularMDL.oData.length; i++) {
                    if (ParticularMDL.oData[i].particulars == "LTC / LFC Current Block") {
                        LFCEncashData.LfcCurStartDat = ParticularMDL.oData[i].startDate;
                        LFCEncashData.LfcCurEndDat = ParticularMDL.oData[i].endDate;
                    } else if (ParticularMDL.oData[i].particulars == "Last Availed Block") {
                        LFCEncashData.LfcLastAvStDat = ParticularMDL.oData[i].startDate;
                        LFCEncashData.LfcLastAvEdDat = ParticularMDL.oData[i].endDate;
                    } else if (ParticularMDL.oData[i].particulars == "Current Block Applied") {
                        LFCEncashData.CurApplStartDat = ParticularMDL.oData[i].startDate;
                        LFCEncashData.CurApplEndDat = ParticularMDL.oData[i].endDate;
                    } else if (ParticularMDL.oData[i].particulars == "Extension for Current Block") {
                        LFCEncashData.ExtCurrAppBlStartD = ParticularMDL.oData[i].startDate;
                        LFCEncashData.ExtCurrAppBlEndD = ParticularMDL.oData[i].endDate;
                    }
                }
                LFCEncashData.SpouseWorkBom = LFCEncashDetailsMDL.oData.SpouseWorkBom;
                LFCEncashData.EligibleDistance = LFCEncash2DetailsMDL.oData.EligibleDistance;
                LFCEncashData.EligibleAmount = LFCEncash2DetailsMDL.oData.EligibleAmount;
                LFCEncashData.LfcEncashAmt = LFCEncash2DetailsMDL.oData.LfcEncashAmt;
                LFCEncashData.LfcLeaveDays = LFCEncash2DetailsMDL.oData.LfcLeaveDays;
                LFCEncashData.LfcSalary = LFCEncash2DetailsMDL.oData.LfcSalary;
                LFCEncashData.LfcTaxSlab = LFCEncash2DetailsMDL.oData.LfcTaxSlab;
                LFCEncashData.LfcTaxAmt = LFCEncash2DetailsMDL.oData.LfcTaxAmt;
                LFCEncashData.LfcNetAmt = LFCEncash2DetailsMDL.oData.LfcNetAmt;
                LFCEncashData.LfcEncashTotAmt = LFCEncash2DetailsMDL.oData.LfcEncashTotAmt;
                LFCEncashData.PlEncashAmt = LFCEncash2DetailsMDL.oData.PlEncashAmt;
                LFCEncashData.PlLeaveDays = LFCEncash2DetailsMDL.oData.PlLeaveDays;
                LFCEncashData.PlTaxSlab = LFCEncash2DetailsMDL.oData.PlTaxSlab;
                LFCEncashData.PlTaxAmt = LFCEncash2DetailsMDL.oData.PlTaxAmt;
                LFCEncashData.PlNetAmt = LFCEncash2DetailsMDL.oData.PlNetAmt;
                LFCEncashData.PlEncashTotAmt = LFCEncash2DetailsMDL.oData.PlEncashTotAmt;
                LFCEncashData.TotalAmt = LFCEncash2DetailsMDL.oData.TotalAmt;
                LFCEncashData.EncashmentToHeader = LFCEncashHeaderMDL.oData;
                LFCEncashData.EncashmentToDependent = EncashmentToDependentMDL.oData;
                // LFCEncashData.EncashmentToDependent.push(CoPassengerMDL.oData);
                LFCEncashData.EncashmentToAttachment = AttachmentMDL.oData;
                // LFCEncashData.SanctionedAmt = this.getView().getModel("LFCEncash2DetailsMDL").getProperty("/SanctionedAmt").toString();
                LFCEncashData.SanctionedAmt = LFCEncash2DetailsMDL.oData.TotalAmt;
                if (LFCEncashData.Status == "REJECTED") {
                    LFCEncashData.RejectReason = comments;
                }
                else {
                    LFCEncashData.Comments = comments;

                    if (LFCEncash2DetailsMDL.oData.CurrentApproverLevel == "1") {
                        LFCEncashData.Approver1Comments = comments;
                    }
                    else {
                        LFCEncashData.Approver1Comments = LFCEncash2DetailsMDL.oData.Approver1Comments;
                    }

                    if (LFCEncash2DetailsMDL.oData.CurrentApproverLevel == "2") {
                        LFCEncashData.Approver2Comments = comments;
                    }
                    else {
                        LFCEncashData.Approver2Comments = LFCEncash2DetailsMDL.oData.Approver2Comments;
                    }

                    if (LFCEncash2DetailsMDL.oData.CurrentApproverLevel == "3") {
                        LFCEncashData.Approver3Comments = comments;
                    }
                    else {
                        LFCEncashData.Approver3Comments = LFCEncash2DetailsMDL.oData.Approver3Comments;
                    }
                }

                LFCEncashData.Approver1 = LFCEncash2DetailsMDL.oData.Approver1;
                LFCEncashData.Approver1Name = LFCEncash2DetailsMDL.oData.Approver1Name;
                LFCEncashData.Approver2 = LFCEncash2DetailsMDL.oData.Approver2;
                LFCEncashData.Approver2Name = LFCEncash2DetailsMDL.oData.Approver2Name;
                LFCEncashData.Approver3 = LFCEncash2DetailsMDL.oData.Approver3;
                LFCEncashData.Approver3Name = LFCEncash2DetailsMDL.oData.Approver3Name;
                LFCEncashData.CbsResponseCode = LFCEncash2DetailsMDL.oData.CbsResponseCode;
                LFCEncashData.CbsResponseMessage = LFCEncash2DetailsMDL.oData.CbsResponseMessage;
                LFCEncashData.CbsStatus = LFCEncash2DetailsMDL.oData.CbsStatus;
                LFCEncashData.CbsSysno = LFCEncash2DetailsMDL.oData.CbsSysno;
                LFCEncashData.CurrentApprover = LFCEncash2DetailsMDL.oData.CurrentApprover;
                LFCEncashData.CurrentApproverLevel = LFCEncash2DetailsMDL.oData.CurrentApproverLevel;
                LFCEncashData.Approver1Date = LFCEncash2DetailsMDL.oData.Approver1Date;
                LFCEncashData.Approver2Date = LFCEncash2DetailsMDL.oData.Approver2Date;
                LFCEncashData.Approver3Date = LFCEncash2DetailsMDL.oData.Approver3Date;

                var oBackEndModel = this.getOwnerComponent().getModel("TravelApprService");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/EncashmentSet", LFCEncashData, {
                    success: jQuery.proxy(this._fupdateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });


            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success(successMsg, {
                    title: "Information!",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("LfcLtc");
                        }
                    }
                });
            },

            _fBackEndInvocationError1: function (oData, response) {
                that.getView().byId(actionButtonId).setEnabled(true);
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageToast.show("Error!");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("LfcLtc");
                        }
                    }
                });
            }

        });
    });
