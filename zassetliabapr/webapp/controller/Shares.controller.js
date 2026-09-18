sap.ui.define([
    "zassetliabapr/controller/BaseController",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/core/util/Export",
    "sap/ui/core/util/ExportTypeCSV"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Dialog, Label, Text, TextArea, Button, MobileLibrary, Export, ExportTypeCSV) {
        "use strict";
        var sPernr, sReqId, rejectModel;
        return BaseController.extend("zassetliabapr.controller.Shares", {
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
                                    id: "idSHBack",
                                    visible: true,
                                    icon: "sap-icon://sys-back",
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    id: "idShaRejRe",
                                    visible: false,
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    id: "bShaApp",
                                    visible: false,
                                    icon: "sap-icon://employee-approvals",
                                    press: this.onApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "bShaRej",
                                    visible: false,
                                    icon: "sap-icon://employee-rejections",
                                    press: this.onReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Next",
                                    type: "Accept",
                                    id: "idSHBtnNext",
                                    icon: "sap-icon://open-command-field",
                                    visible: true,
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Shares').attachPatternMatched(this._onObjectMatched, this);

            },
            onPressNext: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;
                oRouter.navTo("Deposit", {
                    Reqid: Reqid,
                });
            },
            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;
                oRouter.navTo("Jewellery", {
                    Reqid: Reqid,
                });
            },

            onPressExport: function (oEvent) {

                var oModel = this.getView().getModel("MainAppModel");
                var oExport = new Export({

                    exportType: new ExportTypeCSV({
                        fileExtension: "csv",
                        separatorChar: ",",
                        charset: "utf-8"
                    }),

                    models: oModel,

                    rows: {
                        path: "/Shares/results"
                    },

                    // column definitions with column name and binding info for the content

                    columns: [{
                        name: "Share Type",
                        template: {
                            content: "{ShareType}"
                        }
                    }, {
                        name: "Opening Balance",
                        template: {
                            content: "{OpeningBalanceFy}"
                        }
                    }, {
                        name: "Type of securities",
                        template: {
                            content: "{SecurityType}"
                        }
                    },
                    {
                        name: "other securities",
                        template: {
                            content: "{OtherSecurity}"
                        }
                    },
                    {
                        name: "Purchase/Sale Date",
                        template: {
                            content: "{PurchaseDate}"
                        }
                    },
                    {
                        name: "Shares/Units",
                        template: {
                            content: "{NoOfShares}"
                        }
                    },
                    {
                        name: "Description",
                        template: {
                            content: "{ShareDescrip}"
                        }
                    },
                    {
                        name: "Company Name",
                        template: {
                            content: "{CompanyName}"
                        }
                    },
                    {
                        name: "Held in Name of",
                        template: {
                            content: "{SelfFamMember}"
                        }
                    },
                    {
                        name: "Purchase Value",
                        template: {
                            content: "{EachShareValue}"
                        }
                    },
                    {
                        name: "Total Purchase Value",
                        template: {
                            content: "{TotShareValue}"
                        }
                    },
                    {
                        name: "Source of Funds",
                        template: {
                            content: "{FundsSource}"
                        }
                    },
                    {
                        name: "others Source",
                        template: {
                            content: "{OtherSource}"
                        }
                    },
                    {
                        name: "Is Co. App related",
                        template: {
                            content: "{CorelatedApplicant}"
                        }
                    },
                    {
                        name: "Dealing with Co.",
                        template: {
                            content: "{AppPresentFuture}"
                        }
                    },
                    {
                        name: "Profit/Loss",
                        template: {
                            content: "{SaleProfitLoss}"
                        }
                    }, {
                        name: "Closing position",
                        template: {
                            content: "{ClosingPosShare}"
                        }

                    }]
                });

                console.log(oExport);
                oExport.saveFile("Shares").catch(function (oError) {
                    MessageBox.error("Error when downloading data. ..." + oError);
                }).then(function () {
                    oExport.destroy();
                });
                //   sap.m.MessageBox.success("Downloaded Successfully. Use  Convert Text to Column Property  To convert the text to Column.")
            },



            _onObjectMatched: function (oEvent) {
                var ReqId = oEvent.getParameter('arguments').Reqid;
                this.oDataFetch(ReqId, "");
                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");

            },

            onApprove: function () {
                var oModel = this.getView().getModel("MainAppModel");
                oModel.oData.Status = "A";
                this.fnSubmit("Shares", oModel);
                // this.onPressNext();

            },
            onReject: function () {
                this.getView().byId("diaNotesShare").open();

            },
            bCloseNoteAtt: function () {
                this.getView().byId("taAttNotesShare").setValue();
                this.getView().byId("diaNotesShare").close();
            },
            bSaveNoteAtt: function () {
                var taAttNotesLand = this.getView().byId("taAttNotesShare").getValue();
                var oModel = this.getView().getModel("MainAppModel");
                oModel.oData.Flag = "1";
                oModel.oData.Status = "R";
                oModel.oData.CommentsShares = taAttNotesLand;
                this.fnSubmit("Shares", oModel);
                this.getView().byId("diaNotesShare").close();
                // this.onPressNext();
            },
            fnBtnVisiblity: function () {
                var MainAppModel = this.getView().getModel("MainAppModel");
                if (MainAppModel.oData.Shares.results.length > 0) {
                    if (MainAppModel.oData.Shares.results[0].Status == "A" || MainAppModel.oData.Shares.results[0].Status == "R") {
                        this.getView().byId("bShaApp").setVisible(false);
                        this.getView().byId("bShaRej").setVisible(false)
                    }
                }
                else {
                    this.getView().byId("bShaApp").setVisible(false);
                    this.getView().byId("bShaRej").setVisible(false)
                }
                if (MainAppModel.oData.CommentsShares == "") {
                    this.getView().byId("idShaRejRe").setVisible(false);
                } else {
                    this.getView().byId("idShaRejRe").setVisible(true);
                    rejectModel.setData({
                        rejectReason: MainAppModel.oData.CommentsShares,
                    })
                    sap.ui.getCore().setModel(rejectModel, "rejectModel");
                }
                var data = { results: [] };
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData(data);
                this.getView().setModel(AttachModel, "AttachModel");
                //   this.getView().getModel("AttachModel").setData(data);




                for (var i = 0; i < MainAppModel.oData.Attachment.results.length; i++) {
                    if (MainAppModel.oData.Attachment.results[i].Screen === "Shares") {
                        AttachModel.oData.results.push(MainAppModel.oData.Attachment.results[i]);
                        // sap.ui.getCore().getModel().getProperty("/AttachModel").push(MainAppModel.oData.Attachment.results[i]) 

                    }
                }
                this.getView().getModel("AttachModel").setData(AttachModel.oData.results);

            },
            //Attachment
            handleLinkPress: function (oEvent) {

                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.URI);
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

        });
    });
