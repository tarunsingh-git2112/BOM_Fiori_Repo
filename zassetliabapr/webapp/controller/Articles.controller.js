sap.ui.define([
    "zassetliabapr/controller/BaseController",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library"
],

    /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
    function (BaseController, Dialog, Label, Text, TextArea, Button, MobileLibrary) {

        "use strict";
        var sPernr, sReqId, rejectModel;
        return BaseController.extend("zassetliabapr.controller.Articles", {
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
                                    id: "idArtBack",
                                    visible: true,
                                    icon: "sap-icon://sys-back",
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    id: "idArtRejRea",
                                    visible: false,
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    id: "bArtApp",
                                    visible: false,
                                    icon: "sap-icon://employee-approvals",
                                    press: this.onApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "bArtRej",
                                    visible: false,
                                    icon: "sap-icon://employee-rejections",
                                    press: this.onReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Next",
                                    type: "Accept",
                                    id: "idArtBtnNext",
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
                this.getOwnerComponent().getRouter().getRoute('Articles').attachPatternMatched(this._onObjectMatched, this);
            },
            // onPressAdd:function(){

            //  },

            //  handleModifyOtherItemItem:function(){
            //     this.getView().byId("idAddBtn").setVisible(false);
            //     this.getView().byId("idUpdateBtn").setVisible(true);
            //     this.getView().byId("idCancelBtn").setVisible(true);
            //  },
            //  OnPressCancel:function(){
            //     this.getView().byId("idAddBtn").setVisible(true);
            //     this.getView().byId("idUpdateBtn").setVisible(false);
            //     this.getView().byId("idCancelBtn").setVisible(false);
            //  },

            //  onTableRowSelect:function(){
            //      this.getView().byId("idModifyBtn").setEnabled(true);
            //      this.getView().byId("idDeleteItem").setEnabled(true);
            //  },
            onPressNext: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;
                oRouter.navTo("Credit", {
                    Reqid: Reqid,
                });
            },
            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var Reqid = this.getView().getModel("MainAppModel").oData.Reqid;
                oRouter.navTo("Deposit", {
                    Reqid: Reqid,
                });
            },
            _onObjectMatched: function (oEvent) {
                var ReqId = oEvent.getParameter('arguments').Reqid;
                //   var Reqid =this.getView().getModel("MainAppModel").oData.Reqid;
                this.oDataFetch(ReqId, "");
                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");


            },
            onApprove: function () {
                var oModel = this.getView().getModel("MainAppModel");
                oModel.oData.Status = "A";
                this.fnSubmit("Article", oModel);
                // this.onPressNext();
                // Comment out this.onPressNext(); in both approve and reject in all the screens.

            },
            onReject: function () {

                this.getView().byId("diaNotesAttAr").open();

            },
            bCloseNoteAtt: function () {
                this.getView().byId("taAttNotesart").setValue();
                this.getView().byId("diaNotesAttAr").close();
            },
            bSaveNoteAtt: function () {

                var taAttNotesart = this.getView().byId("taAttNotesart").getValue();
                var oModel = this.getView().getModel("MainAppModel");
                oModel.oData.Flag = "1";
                oModel.oData.Status = "R";
                oModel.oData.CommentsArticle = taAttNotesart;
                this.fnSubmit("Article", oModel);
                this.getView().byId("diaNotesAttAr").close();
                // this.onPressNext();
            },
            fnBtnVisiblity: function () {
                var MainAppModel = this.getView().getModel("MainAppModel");
                if (MainAppModel.oData.Article.results.length > 0) {
                    if (MainAppModel.oData.Article.results[0].Status == "A" || MainAppModel.oData.Article.results[0].Status == "R") {
                        this.getView().byId("bArtApp").setVisible(false);
                        this.getView().byId("bArtRej").setVisible(false)
                    }
                }
                else {
                    this.getView().byId("bArtApp").setVisible(false);
                    this.getView().byId("bArtRej").setVisible(false)
                }
                if (MainAppModel.oData.CommentsArticle == "") {
                    this.getView().byId("idArtRejRea").setVisible(false);
                } else {
                    this.getView().byId("idArtRejRea").setVisible(true);
                    rejectModel.setData({
                        rejectReason: MainAppModel.oData.CommentsArticle,
                    })
                    sap.ui.getCore().setModel(rejectModel, "rejectModel");
                }
                var data = { results: [] };
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData(data);
                this.getView().setModel(AttachModel, "AttachModel");
                // this.getView().getModel("AttachModel").setData(data);

                for (var i = 0; i < MainAppModel.oData.Attachment.results.length; i++) {
                    if (MainAppModel.oData.Attachment.results[i].Screen === "Article") {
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
