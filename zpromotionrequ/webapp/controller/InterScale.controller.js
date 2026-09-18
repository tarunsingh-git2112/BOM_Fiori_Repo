sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpromotionrequ/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, oQModel, oDialog1, PromotionReqMDL, Present, Applied, Stream, switchUserFlag, AwardstaffInd, Clerk, ReqId, PromotionReqLocalMDL, ExecLunchClaimHistoryModel, sPernr, PromExamCenterModel, sOthersPerrn, validateFlag;
        return BaseController.extend("zpromotionrequ.controller.InterScale", {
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
                                    id:"idBtnSubmit",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("exeLunch").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                PromotionReqLocalMDL = new JSONModel();
                this.getView().setModel(PromotionReqLocalMDL, "PromotionReqLocalMDL");
                PromotionReqLocalMDL.setSizeLimit("10000");

                //Exam center model
                PromExamCenterModel = new JSONModel();
                this.getView().setModel(PromExamCenterModel, "PromExamCenterModel");
                PromExamCenterModel.setSizeLimit("10000");

                //History Model
                ExecLunchClaimHistoryModel = new JSONModel();
                this.getView().setModel(ExecLunchClaimHistoryModel, "ExecLunchClaimHistoryModel");
                ExecLunchClaimHistoryModel.setSizeLimit("10000");

                // oQModel = new JSONModel([]);
                // oQModel.setData([{
                //     "CourseName": "",
                //     "DegreeName": ""
                // }]);
                // this.getView().setModel(oQModel, "oQModel");

                oQModel = new JSONModel([]);
                this.getView().setModel(oQModel, "oQModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "18447"; 
                // 16893  S4DK903769
                // sPernr = "25646";
                // sPernr = '16987';
                // sPernr = '16893';
                // sPernr = '30490';
                // sPernr = '32756';
                // sPernr = '34586';
                // sPernr = '21674';
                // sPernr = '29211';
                // sPernr = '19161';
                 //sPernr = '20850';

                sOthersPerrn = "";
                this.getCall();
            },

            getCall: function () {
                // var aFilters1 = [];
                // aFilters1.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "CenterList"));
                sap.ui.core.BusyIndicator.show();

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    oBackEndModel.read("/ApplRequestorSet(ApplicationNum='',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "RequestorToPersonal,RequestorToPosting,RequestorToQualification,RequestorToRural,RequestorToSabbatical,RequestorToDisciplinary,RequestorToDisability"
                        },
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    // oBackEndModel.read("/PromotionProcessSet", {
                    //     filters: aFilters,
                    //     success: (that._fGetPromProcessDataSuccess),
                    //     error: (that._fBackEndInvocationError)
                    // });

                }
                else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                    sPernr = sOthersPerrn;

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));


                    oBackEndModel.read("/ApplRequestorSet(ApplicationNum='',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "RequestorToPersonal,RequestorToPosting,RequestorToQualification,RequestorToRural,RequestorToSabbatical,RequestorToDisciplinary,RequestorToDisability"
                        },
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    oBackEndModel.read("/PromotionProcessSet", {
                        filters: aFilters,
                        success: (that._fGetPromProcessDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }

                // oBackEndModel.read("/ValueHelpSet", {
                //     filters: aFilters1,
                //     success: (that._fGetExamCenterDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // oBackEndModel.read("/ApplRequestorSet", {
                //     filters: aFilters,
                //     success: (that._fGetExecLunchHistoryDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });


                this.handleFullScreen();

            },


            // _fGetPromProcessDataSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
            //         pattern: "dd.MM.yyyy"
            //     });
            //     that.getView().byId("SalAdvForm1").setTitle("Promotion Process : " + (new Date(oData.results[0].PromStartDate).getFullYear() + 1) +
            //         "-" + (new Date(oData.results[0].PromEndDate).getFullYear() + 1) + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);
            //     if (AwardstaffInd == "X") {
            //         that.getView().byId("SalAdvForm1").setTitle("Promotion Process : " + new Date(oData.results[0].PromStartDate).getFullYear() +
            //             "-" + new Date(oData.results[0].PromEndDate).getFullYear() + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);
            //         oDateTimeInstance.format(oData.results[0].PromEndDate);
            //     }
            // },

            // Adii (12.09.2025)

            _fGetPromProcessDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });


                var isPhone = sap.ui.Device.system.phone;

                var oForm = that.getView().byId("SalAdvForm1");


                var titleText = "Promotion Process : " +
                    (new Date(oData.results[0].PromStartDate).getFullYear() + 1) + "-" +
                    (new Date(oData.results[0].PromEndDate).getFullYear() + 1) + ", " +
                    oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo;

                if (AwardstaffInd === "X") {
                    titleText = "Promotion Process : " +
                        new Date(oData.results[0].PromStartDate).getFullYear() + "-" +
                        new Date(oData.results[0].PromEndDate).getFullYear() + ", " +
                        oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo;
                    oDateTimeInstance.format(oData.results[0].PromEndDate);
                }


                if (isPhone) {
                    oForm.setTitle("");


                    if (!that._oMobileTitleText) {
                        that._oMobileTitleText = new sap.m.Text({
                            text: titleText,
                            wrapping: true,
                            maxLines: 4,
                            class: "formTitle"
                        });
                        oForm.insertContent(that._oMobileTitleText, 0);
                    } else {
                        that._oMobileTitleText.setText(titleText);
                    }
                } else {
                    oForm.setTitle(titleText);
                }
            },

            //switch user - for others
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zpromotionrequ.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
                this._idOpenDialogSwitchUser.open();
            },

            //Switch User - Temporarily Disable logic
            onPressSwitchUser1: function () {
                sap.m.MessageBox.warning("Temporarily Disabled !!", {
                    title: "Error"
                });
            },

            onOtherPernrLiveChange: function (oEvent) {
                // oEvent.getSource().destroy();
                sOthersPerrn = oEvent.getParameters().value;
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);
            },

            onPressOKSwitchUser: function (evt) {
                //  sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                // this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     

                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();

                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            resetPageData: function () {
                setTimeout(function () {
                    that._onObjectMatched();
                }, 500);

            },


            onPressCancelSwitchUser: function () {
                //    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();

            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },



            onDownload: function (event) {
                debugger;

                //  var applNum=  event.getSource().oParent.mAggregations.cells[0].mProperties.text; //dummy
                var applNum = event.getSource().getBindingContext("ExecLunchClaimHistoryModel").getObject().ApplicationNum;
                var opdfViewer = new sap.m.PDFViewer();
                this.getView().addDependent(opdfViewer);

                //   var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                //   oBackEndModel.read("/AttachmentSet(Pernr='"+sPernr+"',GrievId='',DocumentNumber='5',ApplicationNum='"+applNum+"')/$value", {
                //         success: (that._onDownloadsuccess),
                //         error: (that._fBackEndInvocationError)
                //     });            

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',GrievId='',DocumentNumber='5',ApplicationNum='" + applNum + "')/$value";
                // window.open(sSource);
                window.open(sSource, '_parent');
                // opdfViewer.setSource(sSource);
                // opdfViewer.setTitle("PDF");
                // opdfViewer.open(sSource);

            },

            _onDownloadsuccess: function (oData, response) {
                debugger;
                window.open(sSource);
            },
            onPressItem: function (oData) {
                sap.ui.core.BusyIndicator.hide();
            },

            _fGetDownloadDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                debugger;
            },

            _fGetExamCenterDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PromExamCenterModel").setData(oData.results);
            },

            _fGetExecLunchHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });

                for (var i = 0; i < oData.results.length; i++) {
                    oData.results[i].StatusChangeDtNew = oDateTimeInstance.format(oData.results[i].StatusChangeDt);
                }

                that.getView().getModel("ExecLunchClaimHistoryModel").setData(oData.results);
            },

            _fGetReqDataSuccess: function (oData) {
                debugger;
                sap.ui.core.BusyIndicator.hide();

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });

                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    var oBackEndModel = that.getOwnerComponent().getModel("PromotionReqOData");

                    sOthersPerrn = "";
                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    oBackEndModel.read("/PromotionProcessSet", {
                        filters: aFilters,
                        success: (that._fGetPromProcessDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    var aFilters1 = [];
                    aFilters1.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "CenterList"));
                    oBackEndModel.read("/ValueHelpSet", {
                        filters: aFilters1,
                        success: (that._fGetExamCenterDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    oBackEndModel.read("/ApplRequestorSet", {
                        filters: aFilters,
                        success: (that._fGetExecLunchHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    if (oData.RequestorToPersonal.ExServiceStat == "Yes" || oData.RequestorToPersonal.ExServiceStat == "yes") {
                        that.getView().byId("idMSyear").setVisible(true);
                        that.getView().byId("idMSName").setVisible(true);
                    }
                    // //Third checkbox visible
                    // if(oData.PresentCadre == 'CLERK' || oData.PresentCadre == 'P.T.S.' || oData.PresentCadre == 'SPLAST' || oData.PresentCadre == 'SUBSTF'){
                    //     that.getView().byId("idCheckBoxDeclarOSR").setVisible(false);
                    // }else{
                    //     that.getView().byId("idCheckBoxDeclarOSR").setVisible(true);
                    // }

                    AwardstaffInd = oData.AwardstaffInd;
                    Clerk = oData.PresentCadre;
                    Present = oData.PresentCadre;
                    Applied = oData.AppliedForGrade;
                    Stream = oData.RequestorToPersonal.Specialist;

                    if (oData.AppliedForGrade == "CLERK") {
                        oData.WrtExamOption = "CLERK";
                        that.getView().byId("writtenExamId").setEditable(false);
                    } else {
                        that.getView().byId("writtenExamId").setEditable(true);
                    }

                    if (oData.PresentCadre == "CLERK") {
                        // oData.WrtExamOption = "CLERK";
                        oData.WrtExamOption = "Generalist";
                        that.getView().byId("writtenExamId").setEditable(false);
                    } else {
                        that.getView().byId("writtenExamId").setEditable(true);
                    }
                    if (oData.PresentCadre == "SUBSTF" || oData.PresentCadre == "MMGS III" || oData.PresentCadre == "SMGS IV" || oData.PresentCadre == "SMGS V" || oData.PresentCadre == "TEGS VI" || oData.PresentCadre == "TEGS VII") {
                        oData.WrtExamOption = "Generalist";
                        oData.AppliedUndrChannel = "Merit";
                        that.getView().byId("writtenExamId").setEditable(false);
                        that.getView().byId("AppliedUndrChannelId").setEditable(false);
                    }
                    // //specialization logic
                    if (oData.RequestorToPersonal.Specialist == "GENERALIST") {
                        // that.getView().byId("writtenExamId").setSelectedKey("Generalist");
                        // that.getView().byId("writtenExamId").setSelectedText("Generalist");
                        oData.WrtExamOption = "Generalist";
                        that.getView().byId("writtenExamId").setEditable(false);
                    } else {
                        that.getView().byId("writtenExamId").setEditable(true);
                    }

                    //Seniority logic // added on 21/08/2023
                    if (oData.AppliedUndrChannel == "Merit and Seniority" || oData.AppliedUndrChannel == "Seniority") {
                        // oData.WrtExamOption = "Generalist Officer";
                        that.getView().byId("writtenExamId").setEditable(false);
                    } else {
                        that.getView().byId("writtenExamId").setEditable(true);
                    }

                    if (oData.PresentCadre === 'MMGS III' || oData.PresentCadre === 'SMGS IV' || oData.PresentCadre === 'SMGS V' || oData.PresentCadre === 'TEGS VI' || oData.PresentCadre === 'TEGS VII') {
                        oData.WrtExamOption = "Generalist";
                        that.getView().byId("writtenExamId").setEditable(false);
                    } else if ((oData.PresentCadre === 'JMGS I' && oData.RequestorToPersonal.Specialist === 'SPECIALIST') || (oData.PresentCadre === 'MMGS II' && oData.RequestorToPersonal.Specialist === 'SPECIALIST')) {
                        that.getView().byId("writtenExamId").setEditable(true);
                    } else {
                        that.getView().byId("writtenExamId").setEditable(false);
                    }

                    if (oData.AwardstaffInd == "X") {
                        that.getView().byId("idQualificationTable").setVisible(false);
                        that.getView().byId("idQualifications").setVisible(true);
                        // that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the Award Staff promotion policy of the Bank and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                        that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the Award Staff promotion policy of the Bank.");
                        that.getView().byId("idCheckBoxDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be disqualified for participating in promotion process.");
                        if (oData.RequestorToQualification.results == "") {
                            oQModel = new JSONModel([]);
                            oQModel.setData([{
                                "CourseName": "",
                                "DegreeName": "",
                            }]);

                            that.getView().setModel(oQModel, "oQModel");
                        }
                        else {

                            that.getView().getModel("oQModel").setData(oData.RequestorToQualification.results);
                        }
                    } else {
                        that.getView().byId("idQualificationTable").setVisible(true);
                        that.getView().byId("idQualifications").setVisible(false);
                        // that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the Officer promotion policy of the Bank and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                        that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the Officer promotion policy of the Bank.");
                        that.getView().byId("idCheckBoxDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be disqualified for participating in promotion process.");
                    }
                    if (Clerk == "CLERK") {
                        that.getView().byId("idQualificationTable").setVisible(false);
                        that.getView().byId("idQualifications").setVisible(true);
                        if (oData.RequestorToQualification.results == "") {
                            oQModel = new JSONModel([]);
                            oQModel.setData([{
                                "CourseName": "",
                                "DegreeName": "",
                            }]);

                            that.getView().setModel(oQModel, "oQModel");
                        }
                        else {

                            that.getView().getModel("oQModel").setData(oData.RequestorToQualification.results);
                        }
                    }

                    var LocalMDL = that.getView().getModel("PromotionReqLocalMDL");
                    LocalMDL.setData(oData);

                    that.data = oData;

                    var RuralServiceTableMDL = new JSONModel(oData.RequestorToRural);
                    that.getView().setModel(RuralServiceTableMDL, "RuralServiceTableMDL");

                    // that.getView().byId("idCheckBoxRuralDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that I will abide by the officer promotion policy of the Bank and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");
                    // that.getView().byId("idCheckBoxDeclar").setText("I " + oData.RequestorToPersonal.EmployeeName + " hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be considered as disqualified for promotion.");
                    // that.getView().byId("idCheckBoxDeclar1").setText("I " + oData.RequestorToPersonal.EmployeeName + "hereby declare that I will abide by Regulations 17 and 47 of OSR and Regulation 12 of Bank of Maharashtra Officer Employees� (Conduct) Regulations, 1976. I will dispatch/submit the attached form to my Zonal Office duly signed in hard copy immediately.");

                    if (oData.RequestorToDisability != null) {
                        if (oData.RequestorToDisability.PhysicallyHandicap == "Y") {
                            that.getView().byId("idCheckBoxPhyHand").setSelected(true);
                            that.getView().byId("idScribeReq").setEditable(true);
                            that.getView().byId("idExtraTimeReq").setEditable(true);
                            // that.getView().byId("idScribeReq").setSelectedIndex(0);
                            // that.getView().byId("idExtraTimeReq").setSelectedIndex(0);
                            // that.getView().byId("idScribeReq").setEditable(false);
                            // that.getView().byId("idExtraTimeReq").setEditable(false);

                        } else {
                            that.getView().byId("idScribeReq").setEditable(false);
                            that.getView().byId("idExtraTimeReq").setEditable(false);
                        }

                        if (oData.RequestorToDisability.ScribeReq !== "") {
                            that.getView().byId("idScribeReq").setSelectedIndex(0);
                        }
                        if (oData.RequestorToDisability.ExtraTimeReq !== "") {
                            that.getView().byId("idExtraTimeReq").setSelectedIndex(0);
                        }


                    }

                    if (oData.AppliedUndrChannel == "Merit and Seniority" || oData.AppliedUndrChannel == "") {
                        that.getView().byId("AppliedUndrChannelId").setEditable(true);
                    } else {
                        that.getView().byId("AppliedUndrChannelId").setEditable(false);
                    }

                    var PostingTableMDL = new JSONModel();
                    that.getView().setModel(PostingTableMDL, "PostingTableMDL");
                    var postingData = [];
                    if (oData.RequestorToPosting) {
                        for (var a = 0; a < 2; a++) {
                            postingData = oData.RequestorToPosting.results[a];
                        }
                        that.getView().getModel("PostingTableMDL").setData(postingData);

                    }

                    // Comment (Requirement Change) - 21.11.2023
                    // if(oData.AppliedForGrade == "CLERK"){
                    //     // PromotionReqLocalMDL.oData.WrtExamOption = "CLERK";
                    //     that.getView().byId("idQualificationUpdate").setVisible(true);
                    //     // that.getView().byId("writtenExamId").setEditable(false);
                    // }else{
                    //     that.getView().byId("idQualificationUpdate").setVisible(false);
                    // }

                    PromotionReqLocalMDL.refresh();
                }
            },
            // onChangeAppliedChannel: function (event) {
            //     if (that.data.RequestorToPersonal.AppliedUndrChannel == "Merit and Seniority") {
            //         that.getView().byId("AppliedUndrChannelId").setEditable(true);
            //     } else {
            //         that.getView().byId("AppliedUndrChannelId").setEditable(true);
            //     }
            // },

            //Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                        // semanticObject: "Shell",
                        // action: "home"
                    }

                }));

                var url = window.location.href.split('#')[0] + hash;
                // sap.m.URLHelper.redirect(url, true);
                sap.m.URLHelper.redirect(url);
            },

            OTP: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: '',
                    type: 'Message',
                    content: [
                        new Text({
                            text: 'Validate Captcha and OTP',
                            labelFor: 'sOTP'
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: 'OK',
                        press: function () {
                            oDialog.destroy();
                            that._fOTPSuccess();
                        }
                    }),
                    endButton: new Button({
                        text: 'Back',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            _fOTPSuccess: function () {
                sap.ui.core.BusyIndicator.hide();

                var self = that;
                var oView = self.getView();

                oDialog1 = new Dialog({
                    title: 'Validate your Captcha and OTP',
                    contentWidth: "70%",
                    contentHeight: "70%",
                    content: [
                        new SimpleForm({
                            title: 'Validate your Captcha',
                            layout: "ResponsiveGridLayout",
                            editable: false,
                            labelSpanXL: 3,
                            labelSpanL: 3,
                            labelSpanM: 3,
                            labelSpanS: 12,
                            adjustLabelSpan: true,
                            emptySpanXL: 4,
                            emptySpanL: 4,
                            emptySpanM: 4,
                            emptySpanS: 0,
                            columnsXL: 1,
                            columnsL: 1,
                            columnsM: 1,
                            singleContainerFullSize: false,
                            content: [
                                new TextArea({
                                    editable: false,
                                    id: 'generatecaptcha',
                                }),
                                new Button({
                                    text: 'Refresh',
                                    width: '80%',
                                    id: 'idRefresh',
                                    press: function () {
                                        sap.ui.getCore().byId("idEotp").setVisible(false);
                                        sap.ui.getCore().byId("sOTP").setVisible(false);
                                        sap.ui.getCore().byId("idValidate").setVisible(false);
                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                                            "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                                            "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                                            "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                                            "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                                            "y", "z");
                                        for (var i = 0; i < 6; i++) {
                                            var a = alpha[Math.floor(Math.random() * alpha.length)];
                                            var b = Math.ceil(Math.random() * 10) + "";
                                            var c = alpha[Math.floor(Math.random() * alpha.length)];
                                            var d = alpha[Math.floor(Math.random() * alpha.length)];
                                            var e = Math.ceil(Math.random() * 10) + "";
                                            var f = alpha[Math.floor(Math.random() * alpha.length)];
                                            var g = alpha[Math.floor(Math.random() * alpha.length)];
                                        }
                                        self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                                        self.bCode = self.code.split(" ").join("");
                                        sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                                    }
                                }),
                                new Label({
                                    text: "Please Enter the Captcha"
                                }),
                                new TextArea('captchacheck', {
                                    editable: true,
                                    placeholder: 'Enter Captcha',
                                    liveChange: function () {
                                        $('#captchacheck').on("paste", function (e) {
                                            e.preventDefault();
                                        });

                                    }
                                }),
                                new Button({
                                    text: 'Check',
                                    width: '80%',
                                    id: 'idCheck',
                                    press: function () {
                                        self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                                        self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                                        if (self.Input1 === "") {
                                            sap.m.MessageBox.error("Please enter the captcha");
                                        }
                                        else if (self.Input1 === self.Input2) {
                                            sap.m.MessageBox.success("Enter captcha is correct", {
                                                title: "Success",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setEditable(false);
                                                        sap.ui.getCore().byId("idCheck").setEnabled(false);
                                                        sap.ui.getCore().byId("idRefresh").setEnabled(false);
                                                        var oBackEndModel = that.getOwnerComponent().getModel();
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSETSet(Pernr='" + sPernr + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError2)
                                                        });
                                                    }
                                                }
                                            });
                                        }
                                        else {
                                            sap.m.MessageBox.error("Enter captcha is wrong", {
                                                title: "Error",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                                    }
                                                }
                                            });
                                        }
                                    }
                                }),
                                new Label({
                                    text: 'Enter Your OTP',
                                    labelFor: 'otp',
                                    id: 'idEotp',
                                    visible: false
                                }),
                                new TextArea('sOTP', {
                                    width: '100%',
                                    placeholder: 'Enter OTP',
                                    maxLength: 6,
                                    showExceededText: true,
                                    visible: false
                                })
                            ]
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Validate,
                        text: 'Validate',
                        id: 'idValidate',
                        visible: false,
                        press: function () {
                            self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                            var sVal = self._sOTP;
                            if (regex.test(sVal)) {
                                self._sOTP;
                            } else {
                                sap.m.MessageBox.warning("Incorrect OTP", {
                                    title: "Information",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var url = window.location.href.split('#')[0];
                                            if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSETSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
                            // } else {
                            //     sap.m.MessageBox.error("Incorrect OTP", {
                            //         title: "Error",
                            //         actions: [sap.m.MessageBox.Action.OK],
                            //         EmphasizedAction: sap.m.MessageBox.Action.OK,
                            //         onClose: function (oAction) {
                            //             if (oAction === "OK") {
                            //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
                            //             }
                            //         }
                            //     });
                            // }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog1.destroy();
                    }
                });

                oDialog1.open();
                that.Captcha();
                that.CaptchaCopy();
            },
            Captcha: function () {
                var self = that;
                var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                    "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                    "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                    "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                    "y", "z");
                for (var i = 0; i < 6; i++) {
                    var a = alpha[Math.floor(Math.random() * alpha.length)];
                    var b = Math.ceil(Math.random() * 10) + "";
                    var c = alpha[Math.floor(Math.random() * alpha.length)];
                    var d = alpha[Math.floor(Math.random() * alpha.length)];
                    var e = Math.ceil(Math.random() * 10) + "";
                    var f = alpha[Math.floor(Math.random() * alpha.length)];
                    var g = alpha[Math.floor(Math.random() * alpha.length)];
                }
                var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                var bCode = code.split(" ").join("");
                sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
            },

            _fupdateOTPSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Status == "X") {
                    that.getCall();
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
                                }
                            }
                        }
                    });
                }
            },

            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },

            _fBackEndInvocationError2: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var Mssg = oData.responseText.slice(72, 101);
                sap.m.MessageBox.error(Mssg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    EmphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }
                });
            },
            onLiveChange: function (oEvent) {
                var input = oEvent.getSource();
                input.setValue(input.getValue().toUpperCase());
            },

            onLinkPress: function (response) {
                // this.declDocPdfDwnld = true;
                // window.open("./model/Annexure 1 - Declaration.docx");

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',GrievId='',DocumentNumber='12',ApplicationNum='')/$value";
                window.open(sSource);

            },

            _fBackEndInvocationError: function (response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }

                sap.m.MessageBox.error(sMsg);

                // if(sMsg == "You are not eligibile for the promotion!"){
                // }
            },

            onFilterSelect: function (oEvent) {
                var sKey = oEvent.getParameter("key");
                if (sKey === "history") {

                    that.getView().byId("idFooterToolbar").setVisible(false);

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = that.getOwnerComponent().getModel("PromotionReqOData");

                    oBackEndModel.read("/ApplRequestorSet", {
                        filters: aFilters,
                        success: (that._fGetExecLunchHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    that.getView().byId("idFooterToolbar").setVisible(true);
                }

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request submitted successfully for Application Number " + oData.ApplicationNum);
                    that._onObjectMatched();
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            onValidate: function (response) {
                validateFlag = 0;
                var sAppliedUndrChannel = this.getView().byId("AppliedUndrChannelId"),
                    sDisclaimer1 = this.getView().byId("idCheckBoxRuralDeclar").getSelected(),
                    sDisclaimer2 = this.getView().byId("idCheckBoxDeclar").getSelected(),
                    swrittenExamId = this.getView().byId("writtenExamId").getSelectedKey(),
                    // sexamcenterId = this.getView().byId("examcenterId").getSelectedKey(), //commented Temporarily


                    sidScribeReq = this.getView().byId("idScribeReq").getSelectedIndex(),
                    sidExtraTimeReq = this.getView().byId("idExtraTimeReq").getSelectedIndex();

                // Commented (asked by the clients) - 21.11.2023
                // if(PromotionReqLocalMDL.oData.AppliedForGrade == "CLERK" && this.getView().byId("idQualificationUpdate").getValue() == ""){
                //     sap.m.MessageBox.error("Please update Qualification", {
                //         title: "Error"
                //     });
                //     validateFlag++;
                //     return;
                // }

                if (sAppliedUndrChannel.getEditable() == true) {
                    if (sAppliedUndrChannel.getSelectedKey() == 0) {
                        sap.m.MessageBox.error("Please select Applied Under Channel.", {
                            title: "Error"
                        });
                        validateFlag++;
                        return;
                    }
                }
                if (sDisclaimer1 == false || sDisclaimer2 == false) {
                    sap.m.MessageBox.error("Please select all Declarations.", {
                        title: "Error"
                    });
                    validateFlag++;
                    return;
                }

                if (swrittenExamId == "") {
                    sap.m.MessageBox.error("Please select Written Exam Choice.", {
                        title: "Error"
                    });
                    validateFlag++;
                    return;
                }


                // if (sexamcenterId == "") { //commented Temporarily
                //     sap.m.MessageBox.error("Please select Examination Center.", {
                //         title: "Error"
                //     });
                //     validateFlag++;
                //     return;
                // }

                // var selected = this.getView().byId("idCheckBoxDeclarOSR").getSelected();
                // if (selected == false) {
                //     sap.m.MessageBox.error("Please select third Declaration to download attachment.", {
                //         title: "Error"
                //     });
                //     validateFlag++;
                //     return;
                // }


            },

            onPressSubmit: function (response) {
                var sAppliedUndrChannel = this.getView().byId("AppliedUndrChannelId").getSelectedKey(),
                    sStatusChangeDt = this.getView().getModel("PromotionReqLocalMDL").getProperty("/StatusChangeDt"),
                    // sExamCenter = this.getView().byId("examcenterId").getValue(), //commented Temporarily
                    sDisclaimer1 = this.getView().byId("idCheckBoxRuralDeclar").getSelected(),
                    sDisclaimer2 = this.getView().byId("idCheckBoxDeclar").getSelected(),
                    sidScribeReq = this.getView().byId("idScribeReq").getSelectedIndex(),
                    sidExtraTimeReq = this.getView().byId("idExtraTimeReq").getSelectedIndex();

                this.onValidate();
                if (validateFlag > 0) {
                    return;
                }

                //Payload for Submit
                that.data.Status = "01";
                that.data.Pernr = that.data.RequestorToPersonal.Pernr;
                that.data.EmployeeName = that.data.RequestorToPersonal.EmployeeName;
                that.data.AppliedUndrChannel = sAppliedUndrChannel;
                that.data.ApplicationSubDate = new Date();
                that.data.StatusChangeDt = new Date();
                // that.data.ExamCenter = sExamCenter; //commented Temporarily
                that.data.Disclaimer1 = sDisclaimer1 == true ? "Y" : "N";
                that.data.Disclaimer2 = sDisclaimer2 == true ? "Y" : "N";

                if (that.data.RequestorToDisability) {
                    that.data.RequestorToDisability.ScribeReq = sidScribeReq == 0 ? "Y" : "N";
                    that.data.RequestorToDisability.ExtraTimeReq = sidExtraTimeReq == 0 ? "Y" : "N";
                }

                if (that.data.AwardstaffInd == "X") {
                    that.data.RequestorToQualification.results = that.getView().getModel("oQModel").getData();
                }

                var oBackEndModel = that.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/ApplRequestorSet", that.data, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            onSelectAppliedUnder: function (oEvent) {
                var Value = oEvent.mParameters.value;
                // if (Value == "Seniority" || Value == "Both(Merit and Seniority)") {
                if (Value == "Seniority") {
                    PromotionReqLocalMDL.oData.WrtExamOption = "Generalist";
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                else {
                    that.getView().byId("writtenExamId").setEditable(true);
                    // that.getView().byId("writtenExamId").setValue("");
                }
                if (AwardstaffInd == "X" && Value == "Merit") {
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                if (Present == "MMGS II" && Applied == "MMGS III" && Stream == "GENERALIST" && Value == "Merit") {
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                if (Present == "MMGS II" && Applied == "MMGS III" && Stream == "SPECIALIST" && Value == "Merit") {
                    that.getView().byId("writtenExamId").setEditable(true);
                }
                if (Present == "MMGS II" && Applied == "MMGS III" && Stream == "GENERALIST" && Value == "Both(Merit and Seniority)") {
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                if (Present == "MMGS II" && Applied == "MMGS III" && Stream == "SPECIALIST" && Value == "Both(Merit and Seniority)") {
                    that.getView().byId("writtenExamId").setEditable(true);
                }
                if (Present == "JMGS I" && Applied == "MMGS II" && Stream == "GENERALIST" && Value == "Merit") {
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                if (Present == "JMGS I" && Applied == "MMGS II" && Stream == "GENERALIST" && Value == "Both(Merit and Seniority)") {
                    that.getView().byId("writtenExamId").setEditable(false);
                }
                if (Present == "JMGS I" && Applied == "MMGS II" && Stream == "SPECIALIST" && Value == "Merit") {
                    that.getView().byId("writtenExamId").setEditable(true);
                }
                if (Present == "JMGS I" && Applied == "MMGS II" && Stream == "SPECIALIST" && Value == "Both(Merit and Seniority)") {
                    that.getView().byId("writtenExamId").setEditable(true);
                }
                if (Present == "CLERK" && Applied == "JMGS I" && Value == "Merit") {
                    PromotionReqLocalMDL.oData.WrtExamOption = "Generalist";
                    that.getView().byId("writtenExamId").setEditable(false);
                }

                // if (Clerk == "CLERK" && Value == "Merit") {
                //     that.getView().getModel("PromotionReqLocalMDL").oData.AppliedForGrade = "CLERK";
                // }
            },

            onAddItem: function (oEvent) {
                var Model = this.getView().getModel("oQModel").getData();
                Model.push({
                    "CourseName": "",
                    "DegreeName": "",
                });
                this.getView().getModel("oQModel").setData(Model);
            },

            onDeleteItem: function (oEvent) {
                var selectedItem = this.getView().byId("idQualifications").getSelectedItem().getBindingContext("oQModel").getPath().split("/")[1];
                var oModel = this.getView().getModel("oQModel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("oQModel").setData(oData);
            },
        });
    });