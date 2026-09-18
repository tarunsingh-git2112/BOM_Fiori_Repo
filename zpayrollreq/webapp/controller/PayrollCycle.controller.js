sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpayrollreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, Busy, MessageBox) {
        "use strict";
        var that, PayrollCycleLocalMDL, switchUserFlag, ReqId, PayAllowCreateLocalMDL, PayAllowClaimHistoryModel, sPernr, sOthersPerrn;

        return BaseController.extend("zpayrollreq.controller.PayrollCycle", {

            onInit: function () {
              
    // iOS-specific customization added on 25.9.2025 (Adi)
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
        var oToolbar = this.byId("bar"); 
        if (oToolbar) {
            oToolbar.removeAllContentRight(); 

            var oHBox = new sap.m.HBox({
                justifyContent: "Center",
                width: "100%",
                items: [
                    new sap.m.Button({
                        text: "{i18n>Submit}",
                        type: "Emphasized",
                        visible: true,
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "{i18n>Cancel}",
                        type: "Reject",
                        visible: true,
                        press: this.onPressCancel.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);
        }
    }


                this.getOwnerComponent().getRouter().getRoute("payrollCycle").attachPatternMatched(this._onObjectMatched, this);
                // this.getView().byId("idAppMonth").addStyleClass("cssStyle");

            },          

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                PayrollCycleLocalMDL = new JSONModel([]);
                this.getView().setModel(PayrollCycleLocalMDL, "PayrollCycleLocalMDL");
                PayrollCycleLocalMDL.setSizeLimit("10000");

                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PayrollCycleLocalMDL").setProperty("/exitFullScreen", false);

                //Payroll Allowance Create Model
                PayAllowCreateLocalMDL = new JSONModel();
                this.getView().setModel(PayAllowCreateLocalMDL, "PayAllowCreateLocalMDL");
                PayAllowCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                PayAllowClaimHistoryModel = new JSONModel([]);
                PayAllowClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(PayAllowClaimHistoryModel, "PayAllowClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                
                // sPernr = "2";
                // sPernr = "33343";
                // sOthersPerrn = "";

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("PayCycleOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADER_CALLSet(PfNo='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',ReqId='')", {
                    // filters: aFilters,
                    success: (that._fGetPayAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/cyc_histSet", {
                    filters: aFilters,
                    success: (that._fGetPayAllowHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetPayAllowHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PayAllowClaimHistoryModel").setData(oData.results);

                //Removing intial zeros from PF in Header 
                //    that.getView().getModel("PayAllowClaimHistoryModel").setProperty("/PfNo", HeaderPF);
            },


            _fGetPayAllowDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PayAllowCreateLocalMDL").setData(oData);
                if (switchUserFlag) {
                    if (oData.Eligibility != "YES") {
                        MessageBox.error("Request can be raised for substaff only.");
                        return;
                    }
                }

                //Setting Date Range - past months not allowed
                var date = new Date(); //new Date('2022', '1', '27')
                that.getView().getModel("PayAllowCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                that.getView().getModel("PayAllowCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth() + 2, date.getDate()));
                //setting initial focus at start to override default current selected Date/Month behavior
                that.byId("idAppMonth").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("PayAllowCreateLocalMDL").getProperty("/PfNo");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("PayAllowCreateLocalMDL").setProperty("/PfNo", HeaderPF);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },



            onPressSubmit: function () {
                var sPfNo = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/PfNo"),
                    sName = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Name"),
                    sCadre = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Cadre"),
                    sDesignation = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Designation"),
                    sAccountNo = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Accountno"),
                    sAccountType = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Acctype"),
                    sBranch = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Branch"),
                    sMonthYear = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Appmonth"),
                    sReason = this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Reason");

                var sReqId = "";

                // validate 
                this.onCreateReqValidate();
                if (this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }

                //Payload for Submit
                var oTemp_JSON = new JSONModel({
                    "PfNo": sPfNo,
                    "ReqId": sReqId,
                    "Appmonth": sMonthYear,
                    "Reason": sReason
                });

                var oBackEndModel = this.getOwnerComponent().getModel("PayCycleOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/HEADER_CALLSet", oTemp_JSON.getData(), {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that.getView().getModel("PayAllowCreateLocalMDL").setProperty("/Appmonth", '');
                    that.getView().getModel("PayAllowCreateLocalMDL").setProperty("/Reason", '');
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            //validate create
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Month-Year Selection
                if (this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Appmonth")) {
                    this.getView().getModel("PayAllowCreateLocalMDL").setProperty("/MonthYearVs", "None");
                } else {
                    this.getView().getModel("PayAllowCreateLocalMDL").setProperty("/MonthYearVs", "Error");
                    ValidateFlag = true;
                }

                //Reason
                if (this.getView().getModel("PayAllowCreateLocalMDL").getProperty("/Reason")) {
                    this.getView().getModel("PayAllowCreateLocalMDL").setProperty("/ReasonVs", "None");
                } else {
                    this.getView().getModel("PayAllowCreateLocalMDL").setProperty("/ReasonVs", "Error");
                    ValidateFlag = true;
                }

                this.getView().getModel("PayAllowCreateLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },




            // /switch user - for others
            //    onPressSwitchUser: function() {
            //     if (!this._idOpenDialogSwitchUser) {
            //         this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            //             "zpayrollreq.Fragment.SwitchUser", this);
            //         this.getView().addDependent(this._idOpenDialogSwitchUser);
            //     }
            //     this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn","");        
            //     this._idOpenDialogSwitchUser.open();
            // },

            // onOtherPernrLiveChange : function(oEvent) {
            //    // oEvent.getSource().destroy();
            //    sOthersPerrn = oEvent.getParameters().value;
            //    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);
            //     },


            //   onPressOKSwitchUser: function() {
            //    // sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
            //  //   this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            //     if (sOthersPerrn.trim() !== "") {
            //         // oModelData.OtherPerrn = sOthersPerrn;
            //         // oModel.updateBindings(true);     

            //         this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
            //         this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
            //       //  sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //         this._idOpenDialogSwitchUser.close();

            //         this.resetPageData();

            //     } else {
            //         MessageToast.show("Enter Employee Number");
            //     }
            // },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", otherUser);
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },

            // onPressCancelSwitchUser: function() {
            //    // sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //     this._idOpenDialogSwitchUser.close();

            // },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    //  sOthersPerrn = undefined;
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);

                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {

                // var that = this;

                //   //  Busy.show();
                //     setTimeout(function () {
                //         that._onObjectMatched();
                //     }, 500);  

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("PayCycleOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADER_CALLSet(PfNo='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',ReqId='')", {
                    // filters: aFilters,
                    success: (that._fGetPayAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/cyc_histSet", {
                    filters: aFilters,
                    success: (that._fGetPayAllowHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },



            onPressClear: function () {
                this.getView().byId("idapplicationmonth").setValue("");
                this.getView().byId("idReqAllow").setValue("");
                this.getView().byId("idamount").setValue("");
                this.getView().byId("idreason").setValue("");
            },
            onPressCancel: function () {
                this.onPressClear();
            }


        });
    });