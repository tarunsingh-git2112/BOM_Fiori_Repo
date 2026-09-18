sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztramreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/NumberFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Uploader) {
        "use strict";

        var that, edit, a, RefReqid, AppType, sPernr, sLoginPernr, sReqId, sReqId, sOthersPernr, PMDL, DependentsMDL, LFCEncash2DetailsMDL, CoPassengerMDL, LFCEncashHeaderMDL, LFCEncashDetailsMDL, ParticularMDL, AttachmentMDL, EncashmentToDependentMDL, HeaderAttachMDL, RequestIDMDL, oServiceModel, oModel, excelContent, oModelData, SubTourTypeMDL, TourType;

        return BaseController.extend("ztramreq.controller.LfcLtcEncashmentCreate", {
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
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),

                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/CancelVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('LfcLtcEncashmentCreate').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("LfcLtcEncash");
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
            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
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

                sPernr = oEvent.getParameter('arguments').PFno;
                sReqId = oEvent.getParameter('arguments').Reqid;
                sLoginPernr = oEvent.getParameter('arguments').lpf;

                sOthersPernr = "";

                AppType = "Encashment";

                that.getView().byId("idCoPssngr").setVisible(false);

                var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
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
                    particulars: "Extended till",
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
                var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    oBackEndModel.read("/RequestSet(Pernr='" + sOthersPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "ReqDep,ReqAttach"
                        },
                        success: (that._fGetLFCEncashDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    oBackEndModel.read("/EncashmentSet(Pernr='" + sOthersPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "EncashmentToHeader,EncashmentToDependent,EnchashAttachment"
                        },
                        success: (that._fGetLFCEncashDetails2Success),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    oBackEndModel.read("/RequestSet(Pernr='" + sPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "ReqDep,ReqAttach"
                        },
                        success: (that._fGetLFCEncashDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    oBackEndModel.read("/EncashmentSet(Pernr='" + sPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                        urlParameters: {
                            "$expand": "EncashmentToHeader,EncashmentToDependent,EnchashAttachment"
                        },
                        success: (that._fGetLFCEncashDetails2Success),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fGetLFCEncashDetailsSuccess: function (oData) {

                a = [];
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LFCEncashDetailsMDL").setData(oData);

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
                    } else if (ParticularMDL.oData[i].particulars == "Extended till") {
                        ParticularMDL.oData[i].startDate = oData.ExtCurrAppBlStartD;
                        ParticularMDL.oData[i].endDate = oData.ExtCurrAppBlEndD;
                    }
                }
                that.getView().getModel("PMDL").setData(ParticularMDL.oData);

                if (oData.ReqDep.results.length > 0) {
                    for (var i = 0; i < oData.ReqDep.results.length; i++) {
                        if (oData.ReqDep.results[i].SrNo == "99") {
                            // that.getView().byId("idCoPssngr").setVisible(true);
                            var Model = that.getView().getModel("CoPassengerMDL").getData();
                            Model.push({
                                Reqid: oData.ReqDep.results[i].Reqid,
                                Pernr: sPernr,
                                SrNo: oData.ReqDep.results[i].SrNo,
                                DependentsName: oData.ReqDep.results[i].DependentsName,
                                Relationship: oData.ReqDep.results[i].Relationship,
                                Age: oData.ReqDep.results[i].Age,
                                AppType: AppType,
                                URL: oData.ReqDep.results[i].URL,
                                Income: oData.ReqDep.results[i].Income
                            });
                            that.getView().getModel("CoPassengerMDL").setData(Model);
                            a.push(Model[Model.length - 1]);
                            // that.getView().getModel("EncashmentToDependentMDL").setData(CoPassengerMDL.oData);
                            CoPassengerMDL.refresh();
                        }
                        else {
                            var Model = that.getView().getModel("DependentsMDL").getData();
                            Model.push({
                                Reqid: oData.ReqDep.results[i].Reqid,
                                Pernr: sPernr,
                                SrNo: oData.ReqDep.results[i].SrNo,
                                DependentsName: oData.ReqDep.results[i].DependentsName,
                                Relationship: oData.ReqDep.results[i].Relationship,
                                Age: oData.ReqDep.results[i].Age,
                                AppType: AppType,
                                URL: oData.ReqDep.results[i].URL,
                                Income: oData.ReqDep.results[i].Income
                            });
                            that.getView().getModel("DependentsMDL").setData(Model);
                            a.push(Model[Model.length - 1]);
                            // that.getView().getModel("EncashmentToDependentMDL").setData(DependentsMDL.oData);
                            DependentsMDL.refresh();
                        }
                    }
                    that.getView().getModel("EncashmentToDependentMDL").setData(a);

                }

                if (oData.ReqAttach.results.length > 0) {
                    for (var i = 0; i < oData.ReqAttach.results.length; i++) {
                        var Model = that.getView().getModel("AttachmentMDL").getData();
                        Model.push({
                            AppType: AppType,
                            Erdat: oData.ReqAttach.results[i].Erdat,
                            Ernam: oData.ReqAttach.results[i].Ernam,
                            FileName: oData.ReqAttach.results[i].FileName,
                            MimeType: oData.ReqAttach.results[i].MimeType,
                            Reqid: oData.ReqAttach.results[i].Reqid,
                            Pernr: oData.ReqAttach.results[i].Pernr,
                            SrNo: oData.ReqAttach.results[i].SrNo,
                            URL: oData.ReqAttach.results[i].URL,
                            Value: oData.ReqAttach.results[i].Value
                        });
                        that.getView().getModel("AttachmentMDL").setData(Model);
                        AttachmentMDL.refresh();
                    }
                }

                if (oData.ReqAttach.results) {
                    for (var j = 0; j < oData.ReqAttach.results.length; j++) {
                        for (var i = 0; i < oData.ReqDep.results.length; i++) {
                            if (oData.ReqAttach.results[j].SrNo == oData.ReqDep.results[i].SrNo) {
                                if (oData.ReqDep.results[i].SrNo == 99) {
                                    CoPassengerMDL.oData[0].Attach = {};
                                    CoPassengerMDL.oData[0].Attach.FileName = oData.ReqAttach.results[j].FileName;
                                    CoPassengerMDL.oData[0].Attach.MimeType = oData.ReqAttach.results[j].MimeType;
                                    CoPassengerMDL.oData[0].Attach.Value = oData.ReqAttach.results[j].Value;

                                } else {
                                    DependentsMDL.oData[i].Attach = {};
                                    DependentsMDL.oData[i].Attach.FileName = oData.ReqAttach.results[j].FileName;
                                    DependentsMDL.oData[i].Attach.MimeType = oData.ReqAttach.results[j].MimeType;
                                    DependentsMDL.oData[i].Attach.Value = oData.ReqAttach.results[j].Value;
                                }
                            }
                        }
                    }
                }


                if (oData.SpouseWorkBom == "00000000") {
                    that.getView().byId("idPrevLeav2").setVisible(false);
                    that.getView().getModel("LFCEncashDetailsMDL").setProperty("/SpouseWork", "No");
                }

                DependentsMDL.refresh();
                CoPassengerMDL.refresh();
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

                if (oData.AppType == "Encashment") {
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
                        } else if (ParticularMDL.oData[i].particulars == "Extended till") {
                            ParticularMDL.oData[i].startDate = oData.ExtCurrAppBlStartD;
                            ParticularMDL.oData[i].endDate = oData.ExtCurrAppBlEndD;
                        }
                    }
                    that.getView().getModel("PMDL").setData(ParticularMDL.oData);

                    // var arr2 = [];
                    // if (oData.EncashmentToDependent.results.length > 0) {
                    //     for (var i = 0; i < oData.EncashmentToDependent.results.length; i++) {
                    //         if (oData.EncashmentToDependent.results[i].SrNo == "99") {
                    //             // that.getView().byId("idCoPssngr").setVisible(true);
                    //             var arr1 = [];
                    //             arr1.push(oData.EncashmentToDependent.results[i]);
                    //             that.getView().getModel("CoPassengerMDL").setData(arr1);
                    //         }
                    //         else {
                    //             arr2.push(oData.EncashmentToDependent.results[i]);
                    //             that.getView().getModel("DependentsMDL").setData(arr2);
                    //         }
                    //     }
                    // }

                    if (oData.EnchashAttachment.results.length > 0) {
                        for (var i = 0; i < oData.EnchashAttachment.results.length; i++) {
                            if (oData.EnchashAttachment.results[i].SrNo == "0") {
                                // // var arr3 = [];
                                // // arr3.push(oData.EnchashAttachment.results[i]);
                                // that.getView().getModel("HeaderAttachMDL").setData(oData.EnchashAttachment.results[i]);
                                // // HeaderAttachMDL.refresh();
                                LFCEncash2DetailsMDL.oData.Attach = {};
                                LFCEncash2DetailsMDL.oData.Attach.FileName = oData.EnchashAttachment.results[i].FileName;
                                LFCEncash2DetailsMDL.oData.Attach.MimeType = oData.EnchashAttachment.results[i].MimeType;
                                LFCEncash2DetailsMDL.oData.Attach.Value = oData.EnchashAttachment.results[i].Value;
                            }
                        }
                    }

                    if (oData.SpouseWorkBom == "00000000") {
                        that.getView().byId("idPrevLeav2").setVisible(false);
                        that.getView().getModel("LFCEncashDetailsMDL").setProperty("/SpouseWork", "No");
                    }
                    that.getView().getModel("LFCEncashDetailsMDL").setProperty("/ApplicationFor", oData.ApplicationFor);
                    that.getView().byId("idCheckBoxlDeclar").setSelected(true);
                }

                LFCEncash2DetailsMDL.refresh();
            },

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
                var obj = oEvent.getSource().getBindingContext("DependentsMDL").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("CoPassengerMDL").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleAttachment: function (oEvent) {
                var index = "0";
                this.getFileReader(oEvent, index);
            },

            getFileReader: function (e, index) {
                var that = this;
                var oFileToRead = e.getParameters().files["0"];
                var reader = new FileReader();

                reader.onload = function (readerEvt) {
                    var binaryString;
                    if (!readerEvt) {
                        binaryString = reader.content;
                    } else {
                        binaryString = readerEvt.target.result;
                    }
                    var base64 = btoa(binaryString);

                    var xfdata = {
                        FileName: (oFileToRead.name).toString(),
                        MimeType: (oFileToRead.type).toString(),
                        Value: base64
                    };
                    var aFinalAttachArray = [];
                    aFinalAttachArray.push(xfdata);
                    for (var i = 0; i < AttachmentMDL.oData.length; i++) {
                        if (AttachmentMDL.oData[i].SrNo == "0") {
                            AttachmentMDL.oData[i].FileName = (oFileToRead.name).toString();
                            AttachmentMDL.oData[i].MimeType = (oFileToRead.type).toString();
                            AttachmentMDL.oData[i].Value = base64;
                            AttachmentMDL.oData[i].URL = "";
                        }
                    }
                    LFCEncash2DetailsMDL.oData.Attach = {};
                    LFCEncash2DetailsMDL.oData.Attach.FileName = (oFileToRead.name).toString();
                    LFCEncash2DetailsMDL.oData.Attach.MimeType = (oFileToRead.type).toString();
                    LFCEncash2DetailsMDL.oData.Attach.Value = base64;

                    LFCEncash2DetailsMDL.refresh();
                };
                reader.readAsBinaryString(oFileToRead);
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

            onCreateReqValidate: function () {
                if (LFCEncash2DetailsMDL.oData.TotalAmt == "0.00") {
                    sap.m.MessageBox.error("Total Amount cannot be zero");
                    return false;
                }
                else if (this.getView().byId("idCheckBoxlDeclar").getSelected() == false) {
                    sap.m.MessageBox.error("Please select the check for declaration");
                    return false;
                }
                else {
                    return true;
                }
            },

            onPressSubmit: function () {
                if (this.onCreateReqValidate()) {
                    var LFCEncashData = {};

                    LFCEncashData.Pernr = sPernr;
                    LFCEncashData.LoginPernr = sLoginPernr;
                    LFCEncashData.RequestDt = new Date();
                    LFCEncashData.Reqid = sReqId;
                    LFCEncashData.RequType = "N";
                    LFCEncashData.Status = "PENDING";
                    LFCEncashData.AppType = "Encashment";
                    LFCEncashData.ApplicationFor = LFCEncashDetailsMDL.oData.ApplicationFor;
                    LFCEncashData.ApplicationForCode = LFCEncashDetailsMDL.oData.ApplicationForCode;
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
                        } else if (ParticularMDL.oData[i].particulars == "Extended till") {
                            LFCEncashData.ExtCurrAppBlStartD = ParticularMDL.oData[i].startDate;
                            LFCEncashData.ExtCurrAppBlEndD = ParticularMDL.oData[i].endDate;
                        }
                    }
                    LFCEncashData.SpouseWorkBom = LFCEncashDetailsMDL.oData.SpouseWorkBom;
                    LFCEncashData.EligibleDistance = LFCEncash2DetailsMDL.oData.EligibleDistance;
                    LFCEncashData.EligibleAmount = LFCEncash2DetailsMDL.oData.EligibleAmount;
                    LFCEncashData.LfcEncashAmt = LFCEncash2DetailsMDL.oData.LfcEncashAmt;
                    LFCEncashData.LfcEncashTotAmt = LFCEncash2DetailsMDL.oData.LfcEncashTotAmt;
                    LFCEncashData.LfcLeaveDays = LFCEncash2DetailsMDL.oData.LfcLeaveDays;
                    LFCEncashData.LfcSalary = LFCEncash2DetailsMDL.oData.LfcSalary;
                    LFCEncashData.LfcTaxSlab = LFCEncash2DetailsMDL.oData.LfcTaxSlab;
                    LFCEncashData.LfcTaxAmt = LFCEncash2DetailsMDL.oData.LfcTaxAmt;
                    LFCEncashData.LfcNetAmt = LFCEncash2DetailsMDL.oData.LfcNetAmt;
                    LFCEncashData.PlEncashAmt = LFCEncash2DetailsMDL.oData.PlEncashAmt;
                    LFCEncashData.PlLeaveDays = LFCEncash2DetailsMDL.oData.PlLeaveDays;
                    LFCEncashData.PlTaxSlab = LFCEncash2DetailsMDL.oData.PlTaxSlab;
                    LFCEncashData.PlTaxAmt = LFCEncash2DetailsMDL.oData.PlTaxAmt;
                    LFCEncashData.PlNetAmt = LFCEncash2DetailsMDL.oData.PlNetAmt;
                    LFCEncashData.PlEncashTotAmt = LFCEncash2DetailsMDL.oData.PlEncashTotAmt;
                    LFCEncashData.TotalAmt = LFCEncash2DetailsMDL.oData.TotalAmt;
                    LFCEncashData.EncashmentToHeader = LFCEncashHeaderMDL.oData;
                    if (EncashmentToDependentMDL.oData) {                                  // looping to delete from all dependents (08.06.2023)
                        for (var j = 0; j < EncashmentToDependentMDL.oData.length; j++) {
                            delete EncashmentToDependentMDL.oData[j].Attach;
                        }
                    }
                    // delete EncashmentToDependentMDL.oData[0].Attach;  // Deleted Attach property as it is not found in the metadata (06.06.2023)
                    LFCEncashData.EncashmentToDependent = EncashmentToDependentMDL.oData;
                    // LFCEncashData.EncashmentToDependent.push(CoPassengerMDL.oData);
                    debugger;
                    LFCEncashData.EnchashAttachment = AttachmentMDL.oData;

                    var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/EncashmentSet", LFCEncashData, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },

            _fcreateSuccess: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtcEncash");
                                that.onPressCancel();
                                //clearing the fields,post submission
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend!", {
                        title: "Error"
                    });
                }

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

            onPressCancel: function () {
                that.getOwnerComponent().getRouter().navTo("LfcLtcEncash");
            }

        });
    });
