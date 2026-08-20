sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/util/Export",
    "sap/ui/core/util/ExportTypeCSV",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/library",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Dialog, Label, Text, TextArea, Button, MobileLibrary, Export, ExportTypeCSV, MessageBox, MessageToast, mobileLibrary) {
        "use strict";
        var sReqId, AddValue;
        // shortcut for sap.m.ButtonType
        var ButtonType = mobileLibrary.ButtonType;

        // shortcut for sap.m.DialogType
        var DialogType = mobileLibrary.DialogType;
        var slectedRowIndex, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, FYBeg, FYEnd, sPernr;
        return Controller.extend("zasliabreq.controller.Summary", {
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
                                    text: "Back",
                                    type: "Accept",
                                    id: "idBack",
                                    visible: true,
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Emphasized",
                                    id: "idBtnSubmit",
                                    visible: true,
                                    press: this.onSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Summary').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },

            onInstructionPopup: function () {

                MessageBox.information('1. Before Final Submission, check the summary below for correctness of data submitted by you. \n 2. No correction is allowed after the Final Submission', {
                    title: "Important Instructions"
                });

            },

            _onObjectMatched: function (oEvent) {

                this.onInstructionPopup();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();

                sap.ui.core.BusyIndicator.show();
                that = this;

                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();


                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Summary',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Summary,Summary1,Summary2,Summary3"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetGlobalDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                that.getOwnerComponent("Summary").getModel("oGlobalModel").setData(oData);
                that.getOwnerComponent("Summary").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                MainData = that.getOwnerComponent("Summary").getModel("oGlobalModel");
                oData.Summary1.results[7].LastFyValue = '';
                oData.Summary1.results[8].LastFyValue = '';
                oData.Summary1.results[7].ThisFyValue = '';
                oData.Summary2.results[0].LastFyValue = '';
                oData.Summary3.results[0].LastFyValue = '';
                oData.Summary3.results[0].ThisFyValue = '';
                // oData.Summary3.results[1].LastFyValue = '';

                oViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
                that.getView().setModel(oViewModel, "oViewModel");
                oViewModel.setDefaultBindingMode("TwoWay");

                if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                    that.getView().byId("idBtnSubmit").setVisible(false);
                    that.getView().byId("idChkBox").setVisible(false);
                    that.getView().byId("idTable1").getItems()[Number(0)].getCells()[2].setEditable(false);
                }

                var Value = oData.Summary1.results[7].ProfitLoss;
                var Value1 = oData.Summary1.results[8].ProfitLoss;
                AddValue = Number(Value) + Number(Value1);

            },

            onchange: function (oEvent) {
                var fyyear = oEvent.mParameters.value;
                var NetInc;
                that.getView().byId("idind").setValue(fyyear);
                var Path = oEvent.getSource().getBindingContext("oViewModel").getPath().split("/")[3];
                that.getView().byId("idTable1").getItems()[Number(Path)].getCells()[3].setValue(fyyear);
                NetInc = Number(AddValue) - Number(fyyear);
                var Path = oEvent.getSource().getBindingContext("oViewModel").getPath().split("/")[3];
                that.getView().byId("idTable2").getItems()[Number(Path)].getCells()[3].setValue(NetInc.toFixed(2)).toString();
            },

            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }

                if (sMsg == "Request is Already Submitted!, Please wait until it is Processed.") {
                    sap.m.MessageBox.success(sMsg, {
                        title: "Note",
                        icon: MessageBox.Icon.INFORMATION
                    });
                }
                else {
                    sap.m.MessageBox.error(sMsg);
                }
                // sap.m.MessageBox.error(sMsg);
                // that.oDefaultDialog.destroy();
            },

            onSelectCheckBox: function (oEvent) {

                if (oEvent.getSource().getSelected() === true) {
                    this.getView().byId("idBtnSubmit").setEnabled(true);
                }
                else {
                    this.getView().byId("idBtnSubmit").setEnabled(false);
                }
            },


            onSideNavigationSelect: function () {

                var selectedView = this.getView().byId("sideNavigation").getSelectedKey();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo(selectedView, {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onSubmit: function () {

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        MessageBox.warning("Once Submitted, the record cannot be modified or deleted. \n \nBelow are the forms that are not filled or saved by you: \n  " + oData.WarningMsg +
                            "\n \n Are you sure you want to submit?", {
                            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                            emphasizedAction: MessageBox.Action.OK,
                            onClose: function (sAction) {
                                if (sAction === "CANCEL") {
                                    MessageToast.show("Cancelled");
                                }
                                if (sAction === "OK") {
                                    MainData.oData.Status = "S";
                                    MainData.oData.ChildEntity = "Summary";
                                    MainData.oData.Reqid = sReqId;
                                    MainData.oData.Summary1.results[7].LastFyValue = "0.00";
                                    MainData.oData.Summary1.results[7].ThisFyValue = "0.00";
                                    MainData.oData.Summary1.results[8].LastFyValue = "0.00";
                                    MainData.oData.Summary2.results[0].LastFyValue = "0.00";
                                    MainData.oData.Summary3.results[0].LastFyValue = "0.00";
                                    MainData.oData.Summary3.results[0].ThisFyValue = "0.00";

                                    if (oData.Article.results.length > 0 &&
                                        oData.Article.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Articles details again since it got rejected.");
                                    }

                                    else if (oData.CreditCard.results.length > 0 &&
                                        oData.CreditCard.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Credit Card details again since it got rejected.");
                                    }

                                    else if (oData.Deposit.results.length > 0 &&
                                        oData.Deposit.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Deposit details again since it got rejected.");
                                    }

                                    else if (oData.Spouse.results.length > 0 &&
                                        oData.Spouse.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Spouse details again since it got rejected.");
                                    }

                                    else if (oData.FamilyLiability.results.length > 0 &&
                                        oData.FamilyLiability.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Family and Liability details again since it got rejected.");

                                    }
                                    else if (oData.Insurance.results.length > 0 &&
                                        oData.Insurance.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Insurance details again since it got rejected.");

                                    }
                                    else if (oData.Jewellery.results.length > 0 &&
                                        oData.Jewellery.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Jewellery details again since it got rejected.");

                                    }

                                    else if (oData.LandBuilding.results.length > 0 &&
                                        oData.LandBuilding.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Land and Building details again since it got rejected.");

                                    }
                                    else if (oData.LoanLiability.results.length > 0 &&
                                        oData.LoanLiability.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Loans & Liabilities details again since it got rejected.");

                                    }
                                    else if (oData.Shares.results.length > 0 &&
                                        oData.Shares.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Shares/Purchase details again since it got rejected.");

                                    }
                                    else if (oData.OtherSources.results.length > 0 &&
                                        oData.OtherSources.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Sources other than salary details again since it got rejected.");

                                    }
                                    else if (oData.Vehicle.results.length > 0 &&
                                        oData.Vehicle.results[0].Status === "R") {
                                        MessageBox.error("Cannot Submit Request. Please fill Sources Vehicle details again since it got rejected.");

                                    }
                                    else {

                                        oBackEndModel.create("/HeaderSet", MainData.oData, {

                                            success: function (oData) {

                                                sap.ui.core.BusyIndicator.hide();
                                                sap.m.MessageBox.success("Request Submitted Successfully");
                                                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                                                oRouter.navTo("Mainview", {
                                                    sPernr: sPernr,
                                                    sReqId: sReqId,
                                                    sBegda: FYBeg,
                                                    sEndda: FYEnd

                                                });
                                                //  that.oDefaultDialog.destroy();
                                            },
                                            error: (that._fBackEndInvocationError)
                                        });
                                    }
                                }
                            }


                        });
                    },


                    error: (that._fBackEndInvocationError)
                });


            },


            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressMain: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLand: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressVeh: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressIns: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressJew: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressShares: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressDep: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressArt: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressCredit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressFamily: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressEar: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressSources: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onBeforeRendering: function () {
                //  this.byId('idTable').setModel(oViewModel);
            }
        });
    });