sap.ui.define([
    "zfurnreq/controller/BaseController",
    // "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageBox) {
        "use strict";

        var that,
            ReqText,
            oDataModel,
            sReqid,
            sPernr,
            sOtherPernr,
            GetCall = false;
        return BaseController.extend("zfurnreq.controller.commonView", {
            onInit: function () {

                // iOS-specific customization added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("IDBar");
                    if (oToolbar) {
                        oToolbar.removeAllContentRight();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Next",
                                    type: "Emphasized",
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    class: "sapUiSizeCompact"
                                })
                            ]
                        });

                        oToolbar.addContentRight(oHBox);
                    }
                }

                that = this;
                this.getOwnerComponent().getRouter().getRoute("commonView").attachPatternMatched(this.onObjectMatched, this);
            },

            onObjectMatched: function (oEvent) {
                ReqText = oEvent.getParameter('arguments').RequestText;
                sReqid = oEvent.getParameter('arguments').Reqid;
                if (sReqid === undefined) {
                    sReqid = ""
                    this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                }
                sPernr = oEvent.getParameter('arguments').Pernr;
                GetCall = oEvent.getParameter('arguments').GetCall;

                if (ReqText.includes('VRS')) {
                    this.getView().getModel("oGlobalModel").setProperty("/VRS", true);
                } else {
                    this.getView().getModel("oGlobalModel").setProperty("/VRS", false);
                }

                oDataModel = new JSONModel([]);
                this.getView().setModel(oDataModel,"oDataModel");
                oDataModel.setSizeLimit("10000");

                sOtherPernr = "";

                if (GetCall) {
                    this._fnComFieldData();
                }
                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPhone").setVisible(true);
                    this.getView().byId("idDes").setVisible(false);
                    this.getView().byId("idText").setVisible(false);
                }
                else {
                    this.getView().byId("idPhone").setVisible(false);
                    this.getView().byId("idDes").setVisible(true);
                    this.getView().byId("idText").setVisible(true);
                }
            },

            // Get Call 
            _fnComFieldData: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',ReqType='" + ReqText + "',OtherPernr='" + sOtherPernr + "',DateOfExit='')", {
                    urlParameters: {
                        "$expand": "History,Item,Attachment"
                    },
                    success: (that._fGetComFieldSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Get Success Call
            _fGetComFieldSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                if (oData.DateOfExit === "") {
                    oData.DateOfExit = null
                } else {
                    var day = oData.DateOfExit.substring(0, 2);
                    var month = oData.DateOfExit.substring(3, 5);
                    var year = oData.DateOfExit.substring(6, 10);

                    var vDate = month + "/" + day + "/" + year + "," + 12 + ":" + 30;
                    oData.DateOfExit = new Date(vDate);
                }

                that.getView().getModel("oLocalMDL").setDefaultBindingMode("TwoWay");
                that.getView().getModel("oLocalMDL").setData(oData);

                // that.getView().getModel("oLocalMDL").setProperty("/DateOfExit", new Date(oData.DateOfExit));
            },

            //Error call fn
            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            // Navigating to RequestView 
            onPressNext: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oLocalMDL.oData.Reqid;
                // this.getView().getModel("oGlobalModel").setProperty("/Reqid", obj.Reqid);
                var CaseId = obj;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                }

                if (that.getView().getModel("oGlobalModel").getProperty("/VRS") === true) {
                    if (that.getView().byId("idDoEx").getValue()) {
                        var vDoExit = that.convertSlashToDash(that.getView().byId("idDoEx").getValue());
                    }
                    else {
                        var msg = "Please Enter the Date of Exit to Proceed";
                        MessageBox.error(msg, {
                            title: "Error"
                        });
                        return
                    }
                } else {
                    vDoExit = '';
                }
                var vPlace = that.getView().getModel("oLocalMDL").getProperty("/PlaceOfResd"),
                    vStatus = that.getView().getModel("oLocalMDL").getProperty("/StatusOfResd"),
                    vMob = that.getView().getModel("oLocalMDL").getProperty("/Mobileno");

                if (!vPlace || !vStatus || !vMob) {
                    var msg = "Please Enter the Mandatory Fields to Proceed";
                    MessageBox.error(msg, {
                        title: "Error"
                    });
                    return
                }

                this.getOwnerComponent().getRouter().navTo("requestView", {
                    RequestText: ReqText,
                    Reqid: CaseId,
                    Pernr: sPernr,
                    DoExit: vDoExit
                });
            },

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            // // Email Validation
            // onchangeEmail: function (oEvent) {
            //     var email = oEvent.getSource().getValue();
            //     var mailregex = /^\w+[\w-+\.]*\@\mahabank.co.in/;
            //     if (!email.match(mailregex)) {
            //         var msg = "Please enter Valid email I'd";
            //         sap.m.MessageBox.error(msg, {
            //             title: "Error"
            //         });
            //         this.getView().byId("idmail").setValue("");
            //     }
            // }
        });
    });
