sap.ui.define([
    "zassetliabapr/controller/BaseController",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/util/Export",
    "sap/ui/core/util/ExportTypeCSV",
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Dialog, Label, Text, TextArea, Button, MobileLibrary, Export, ExportTypeCSV, mobileLibrary) {
        "use strict";
        var rejectModel;
        // shortcut for sap.m.ButtonType
        var ButtonType = mobileLibrary.ButtonType;
        var sPernr, sReqId;
        // shortcut for sap.m.DialogType
        var DialogType = mobileLibrary.DialogType;
        var slectedRowIndex, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr;
        return BaseController.extend("zassetliabapr.controller.Summary", {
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
                                    id: "idSBack",
                                    visible: true,
                                    icon: "sap-icon://sys-back",
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    id: "idRejRea",
                                    visible: false,
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    id: "btnFApprove",
                                    visible: true,
                                    icon: "sap-icon://employee-approvals",
                                    press: this.fnFinalApp.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "btnFReject",
                                    visible: true,
                                    icon: "sap-icon://employee-rejections",
                                    press: this.fnFinalRej.bind(this),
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


            _onObjectMatched: function (oEvent) {
                var ReqId = oEvent.getParameter('arguments').Reqid;
                this.oDataFetch(ReqId, "");
                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");

            },
            fnBtnVisiblity: function () {
                var MainAppModel = this.getView().getModel("MainAppModel");
                if (MainAppModel.oData.Flag == 1) {
                    this.getView().byId("btnFReject").setVisible(true);
                    this.getView().byId("btnFApprove").setVisible(false);
                } else {
                    this.getView().byId("btnFApprove").setVisible(true);
                    this.getView().byId("btnFReject").setVisible(true);
                }
                if (MainAppModel.oData.ApproverComments == "") {
                    this.getView().byId("idRejRea").setVisible(false);
                } else {
                    this.getView().byId("idRejRea").setVisible(true);
                    rejectModel.setData({
                        rejectReason: MainAppModel.oData.ApproverComments,
                    })
                    sap.ui.getCore().setModel(rejectModel, "rejectModel");
                }
            },
            fnFinalApp: function () {
                var MainData = this.getView().getModel("MainAppModel");


                if (!this.oDefaultDialog1) {
                    this.oDefaultDialog1 = new Dialog({
                        title: "Confirmation",
                        content: new Text({
                            //  if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            text: MainData.oData.WarningMsg + "Do you want to approve all?",
                            class: "sapUiLargeMarginBegin"


                        }),
                        beginButton: new Button({
                            type: ButtonType.Emphasized,
                            text: "Yes",
                            press: function () {
                                var MainData = this.getView().getModel("MainAppModel");
                                MainData.oData.Status = "A";
                                this.fnSubmit("Summary", MainData)
                                this.oDefaultDialog1.close();
                                //  this.oDefaultDialog.destroy();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "No",
                            press: function () {
                                this.oDefaultDialog1.close();
                                //   this.oDefaultDialog.destroy();
                            }.bind(this)
                        })
                    });

                    // to get access to the controller's model
                    this.getView().addDependent(this.oDefaultDialog1);
                }

                this.oDefaultDialog1.open();
                // this.onPressView();
            },

            onReject: function () {
                this.getView().byId("diaNotesSum").open();

            },
            bCloseNoteAtt: function () {
                this.getView().byId("taAttNotesSum").setValue();
                this.getView().byId("diaNotesSum").close();
            },
            bSaveNoteAtt: function () {
                var taAttNotesLand = this.getView().byId("taAttNotesSum").getValue();
                var oModel = this.getView().getModel("MainAppModel");
                oModel.oData.Flag = "1";
                oModel.oData.Status = "R";

                // --------UAT 29/11

                //  oModel.oData.CommentsOthersources= taAttNotesLand;
                oModel.oData.ApproverComments = taAttNotesLand;

                this.fnSubmit("Summary", oModel);
                this.getView().byId("diaNotesSour").close();
                // this.onPressNext();
            },


            fnFinalRej: function () {
                var MainData = this.getView().getModel("MainAppModel");
                if (!this.oDefaultDialog) {
                    this.oDefaultDialog = new Dialog({
                        title: "Confirmation",
                        content: new Text({
                            text: MainData.oData.WarningMsg + "Do you want to reject all?",
                            class: "sapUiLargeMarginBegin"


                        }),
                        beginButton: new Button({
                            type: ButtonType.Emphasized,
                            text: "Yes",
                            press: function () {

                                var MainData = this.getView().getModel("MainAppModel");

                                MainData.oData.Status = "R";
                                this.onReject();
                                // this.fnSubmit("Summary",MainData)
                                this.oDefaultDialog.close();
                                //  this.oDefaultDialog.destroy();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "No",
                            press: function () {
                                this.oDefaultDialog.close();
                                //   this.oDefaultDialog.destroy();
                            }.bind(this)
                        })
                    });

                    // to get access to the controller's model
                    this.getView().addDependent(this.oDefaultDialog);
                }

                this.oDefaultDialog.open();
                // this.onPressView();
            },

            onPressView: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("AppListModel");
                oRouter.navTo("View1", {
                    Reqid: Reqid,
                });
            },


            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;
                oRouter.navTo("Sources", {
                    Reqid: Reqid,
                });
            },

            onPressLand: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    Reqid: Reqid,
                });
            },
            onPressLoans: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    Reqid: Reqid,
                });
            },
            onPressVeh: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    Reqid: Reqid,
                });
            },
            onPressIns: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    Reqid: Reqid,
                });
            },
            onPressJew: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    Reqid: Reqid,
                });
            },
            onPressShares: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    Reqid: Reqid,
                });
            },
            onPressDep: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
                    Reqid: Reqid,
                });
            },
            onPressArt: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    Reqid: Reqid,
                });
            },
            onPressCredit: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    Reqid: Reqid,
                });
            },
            onPressLoans: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    Reqid: Reqid,
                });
            },
            onPressFamily: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    Reqid: Reqid,
                });
            },
            onPressEar: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
                    Reqid: Reqid,
                });
            },
            onPressSources: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    Reqid: Reqid,
                });
            },
            onPressSumm: function () {
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Summary", {
                    Reqid: Reqid,
                });
            },

            onPressRejectReason: function () {
                if (this.dialogFragment != undefined) {
                    this.dialogFragment.destroy();
                }

                //  if (!this.dialogFragment) {
                this.dialogFragment = sap.ui.xmlfragment("zassetliabapr.fragments.RejectReason", this);
                sap.ui.getCore().byId("cancelBtn").attachPress(function () {
                    this.dialogFragment.close();
                    this.dialogFragment.destroy();
                }.bind(this));
                // }

                this.dialogFragment.attachAfterClose(function () {
                    this.destroy(); // view is destroyed as a video plays inside
                });
                this.dialogFragment.open();

            },


            onBeforeRendering: function () {
                //  this.byId('idTable').setModel(oViewModel);
            }


        });
    });
