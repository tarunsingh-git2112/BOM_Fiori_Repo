sap.ui.define([
    "zloansub/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/UploadCollectionParameter",
    "zloansub/model/formatter",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/ButtonType",
    'sap/ui/layout/form/SimpleForm',

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, UploadCollectionParameter, formatter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, unionLocalMDL, oDialog1, OTPPernr;
        return BaseController.extend("zloansub.controller.Union", {
            formatter: formatter,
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
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                var uSubData = {
                    "unionMDL": [
                        {
                            key: "Yes",
                        }, {
                            key: "No"
                        }

                    ]
                };
                var uModel = new JSONModel(uSubData);
                this.getView().setModel(uModel, "unionModel");
                this._oDataModel = this.getOwnerComponent().getModel("UnionGlobalModel");

                this.getOwnerComponent().getRouter().getRoute("union").attachPatternMatched(this._onObjectMatched, this);

                var data = {
                    myDate: new Date()
                };
                var dModel = new JSONModel(data);
                this.getView().setModel(dModel, "date");
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("unionLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("unionLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("unionLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("unionLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _fnBusy: function () {
                return sap.ui.core.BusyIndicator.show(0);
            },

            _fnHide: function () {
                return sap.ui.core.BusyIndicator.hide(0);
            },
            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser, "");
            },

            onPressSelfUser: function () {
                this._fnAPICall("", "");
            },

            _onMonthYearSelect: function (oEvent, sKey) {
                if (!oEvent.getParameter('valid')) {
                    oEvent.getSource().setValueState("Error");
                    oEvent.getSource().setValueStateText("Date should be entered in format:'MM/yyy");
                    return;
                } else {
                    oEvent.getSource().setValueState("None");
                }
            },

            onTextAreaChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                if (oVal.length > 20) {
                    oVal = oVal.slice(0, 20);
                    oEvt.getSource().setValue(oVal);
                }
            },

            onChangeSection: function (oEvt, sUser) {
                // var title = oEvt.getParameters().section.mProperties.title;
                var title = oEvt.mParameters.section.mProperties.title;
                if (title == "Create Request" || title == "CREATE REQUEST") {
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                }
                if (title == "Claim History" || title == "CLAIM HISTORY") {
                    // this.getView().byId("idBtnSubmit").setVisible(false);
                    // this.getView().byId("idBtnCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);

                }
                var that = this,
                    sPernr = this.getView().getModel("UnionHeaderModel").getProperty("/PfNo"),
                    aFilters = [],
                    //oTitle = oEvt.getParameter("section").getTitle(),
                    oTitle = oEvt.getSource().getSelectedSection(),
                    oModel = new JSONModel();

                if (oTitle.split("--")[oTitle.split("--").length - 1] === "ObjectPageSection1") {
                    aFilters.push(new Filter("PfNo", FilterOperator.EQ, sPernr));
                    this._fnBusy();
                    this._oDataModel.read("/UnionHeaderSet", {
                        filters: aFilters,
                        success: function (oData) {
                            that._fnHide();
                            if (oData.results.length > 0) {
                                oModel.setSizeLimit(oData.results.length);
                                oModel.setData(oData.results);
                            } else {
                                oModel.setData([]);
                            }
                            that.getView().setModel(oModel, "HistoryModel");
                        },
                        error: function (oError) {
                            that._fnHide();
                            oModel.setData([]);
                            that.getView().setModel(oModel, "HistoryModel");
                        }
                    });
                }
            },

            onUnionListChange: function (oEvt) {
                var that = this;
                if (oEvt.getSource().getSelectedKey() !== "") {
                    var oDuplicate = false,
                        oFlag = false, oMes,
                        oSelectedUnion = oEvt.getSource().getSelectedItem().getBindingContext("UnionListModel"),
                        oSelectedUnionItem = oSelectedUnion.getObject(),
                        //oSelectedIndex = parseInt(oSelectedUnion.sPath.split("/")[1]),
                        oSelectedKey = oEvt.getSource().getSelectedKey(),

                        oTableItem = oEvt.getSource().getParent().getBindingContext("UnionHeaderModel").getObject(),
                        sPernr = oTableItem.PfNo,
                        oSelectedIndex = parseInt(oEvt.getSource().getParent().getBindingContext("UnionHeaderModel").getPath().split("/HeaderToItem/results/")[1]),
                        oTableData = this.getView().getModel("UnionHeaderModel").getProperty("/HeaderToItem/results");
                    oTableData.forEach(function (ele, index) {
                        if (ele.Subtype === oSelectedKey && index !== oSelectedIndex) {
                            oDuplicate = true
                        }

                    });

                    if (oDuplicate) {
                        oEvt.getSource().setSelectedKey("");
                        oTableItem.Amount = "";
                        oTableItem.Wagetype = "";
                        this.getView().getModel("UnionHeaderModel").refresh(true);
                        oMes = "The Selected Union is already exits, Please select another";
                        MessageBox.error(oMes);
                        return false;
                    }

                    oTableData.forEach(function (ele, index) {
                        if (ele.unionSub === "N" || ele.unionSub === "YX") {
                            if (ele.Subtype[0] === oSelectedKey[0] && index !== oSelectedIndex) {
                                oFlag = true
                            }
                        }
                    });

                    if (oFlag) {
                        oEvt.getSource().setSelectedKey("");
                        oTableItem.Amount = "";
                        oTableItem.Wagetype = "";
                        this.getView().getModel("UnionHeaderModel").refresh(true);
                        if (oSelectedKey[0] === "9") {
                            // oMes = "The subtype with 9 series is already added, Please select the other subtype";
                            oMes = "Only one Trade Union can be applied , Please select the other Union";
                        } else {
                            // oMes = "The subtype with 8 series is already added, Please select the other subtype";
                            oMes = "Only one Welfare Associations can be applied , Please select the other Union";

                        }
                        MessageBox.error(oMes);
                        return false;
                    }

                    var sKey = this._oDataModel.createKey("/UnionItemSet", {
                        "RequestId": '',
                        "PfNo": sPernr,
                        "Subtype": oSelectedKey
                    });

                    this._fnBusy();
                    this._oDataModel.read(sKey, {
                        success: function (oData) {

                            that._fnHide();
                            var type = oData.Subtype;
                            if (type == "8811" || type == "9911") {
                                oTableItem.Amount = "0.00";
                                // this.getView().getModel("UnionHeaderModel").setValue("0.00");
                            }
                            else {
                                oTableItem.Amount = oData.Amount.trim();
                            }
                            // oTableItem.Amount = oData.Amount.trim();
                            oTableItem.Wagetype = oData.Wagetype;
                            oTableItem.unionSub = (oData.member === "X" ? "YX" : "N");
                            that.getView().getModel("UnionHeaderModel").refresh(true);
                        },
                        error: function (oError) {
                            var oMes = "Something went wrong while fecting the Data,Please try again";
                            that._fnHide();
                            if (!!oError.response) {
                                if (!!oError.response.body) {
                                    oMes = JSON.parse(oError.response.body).error.message.value;
                                }
                            }
                            MessageBox.error(oMes);
                            oTableItem.Amount = "";
                            oTableItem.Wagetype = "";
                            that.getView().getModel("UnionHeaderModel").refresh(true);
                        }
                    });
                    oTableItem.Amount = (oSelectedUnionItem.Amount).trim();
                    oTableItem.Wagetype = oSelectedUnionItem.Wagetype;
                    this.getView().getModel("UnionHeaderModel").refresh(true);
                } else {
                    if (oEvt.getSource().getSelectedKey() === "") {
                        oEvt.getSource().setSelectedKey("");
                        var oTableItem = oEvt.getSource().getParent().getBindingContext("UnionHeaderModel").getObject();
                        oTableItem.Amount = "";
                        oTableItem.Wagetype = "";
                        this.getView().getModel("UnionHeaderModel").refresh(true);
                    }
                }

            },
            onPressCancel: function () {
                var that = this;
                MessageBox.confirm("Do you want to cancel", {
                    actions: ["OK", "CANCEL"],
                    emphasizedAction: "OK",
                    onClose: function (sAction) {
                        if (sAction === "OK") {
                            that.getView().byId("idMonthYear").setDateValue(null);
                            that.getView().byId("reasonId").setValue("");
                            that.getView().byId("idMonthYear").setValueState("None");
                            that.getView().byId("UploadCollection").removeAllItems();
                            that._fnAPICall("", "");

                        }
                    }
                });
            },

            oncancel: function () {
                var that = this;
                that.getView().byId("reasonId").setValue("");

            },


            _onAddSubscriptionTabRow: function () {
                var i = 0,
                    oTableModel = this.getView().getModel("UnionHeaderModel"),
                    oTableData = oTableModel.getProperty("/HeaderToItem/results");
                oTableData.forEach(function (ele) {
                    if (ele.unionSub === "N") {
                        i++;
                    }
                });
                if (i >= 1) {
                    MessageBox.error("Can be added only one records");
                    return false;
                }
                oTableData.push({
                    "RequestId": "",
                    "PfNo": oTableData[0].PfNo,
                    "Subtype": "",
                    "Stext": "",
                    "Wagetype": "",
                    "Wtext": "",
                    "Member": "",
                    "Amount": "",
                    "unionSub": "N"
                });
                oTableModel.setProperty("/HeaderToItem/results", oTableData);
                oTableModel.refresh(true);

            },

            _onDeleteSubscriptionTabRow: function (oEvent) {
                var oTableModel = this.getView().getModel("UnionHeaderModel"),
                    oTableData = oTableModel.getProperty("/HeaderToItem/results"),
                    oSelectedIndex = parseInt(oEvent.getSource().getParent().getBindingContext("UnionHeaderModel").getPath().split("/HeaderToItem/results/")[1]);
                oTableData.splice(oSelectedIndex, 1);
                oTableModel.setProperty("/HeaderToItem/results", oTableData);
                oTableModel.refresh(true);


            },

            _onObjectMatched: function () {
                that = this;

                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

                var aFilters = [];
                unionLocalMDL = new JSONModel({
                    "btnVisible": true
                });
                this.getView().setModel(unionLocalMDL, "unionLocalMDL");
                //unionLocalMDL.setSizeLimit("10000");

                this.getView().getModel("unionLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("unionLocalMDL").setProperty("/exitFullScreen", false);
                //UnionList
                // this._oDataModel.setHeaders({
                //     "X-CSRF-Token":"Fetch",
                //     "Content-Type": "application/atom+xml"
                // });

                this._fnAPICall("", "");
                // this._oDataModel.read("/UnionListSet", {
                //     success: function (oData, response) {
                //         //  that._csrfToken = response.getHeaders();
                //         var oModel = new JSONModel();
                //         oModel.setSizeLimit(oData.results.length);
                //         if (oData.results.length > 0) {
                //             oData.results.forEach(function (ele) {
                //                 if ((ele.Subtype).charAt(0) === "8") {
                //                     ele.groupName = "Welfare Associations";
                //                 } else {
                //                     ele.groupName = "Trade Unions";
                //                 }
                //             })
                //         }
                //         oModel.setData(oData.results);
                //         that.getView().setModel(oModel, "UnionListModel");
                //     },
                //     error: function (oError) {

                //     }

                // });
            },
            _fnAPICall: function (sOtherUser, logPernr) {
                var that = this,
                    sPernr, sKey,
                    aFilters = [];
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    // sPernr = "23651";
                    // sPernr = "32075";
                } else {
                    // sPernr = "21399";
                    // sPernr = "32075";
                    // sPernr = "23651";
                }
                // sPernr = "33343";

                if (logPernr !== "") {
                    sPernr = logPernr;
                }

                sKey = this._oDataModel.createKey("/UnionHeaderSet", {
                    "RequestId": '',
                    "PfNo": sPernr,
                    "OtherPfNo": sOtherUser
                });

                this._fnBusy();
                this._oDataModel.read(sKey, {

                    urlParameters: {
                        "$expand": 'HeaderToItem'
                    },
                    success: function (oData) {
                        that._fnHide();
                        OTPPernr = oData.PfNo.substr(3, 5);
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                            that.OTP();
                        } else {
                            that._oDataModel.read("/UnionListSet", {
                                success: function (oData, response) {
                                    //  that._csrfToken = response.getHeaders();
                                    var oModel = new JSONModel();
                                    oModel.setSizeLimit(oData.results.length);
                                    if (oData.results.length > 0) {
                                        oData.results.forEach(function (ele) {
                                            if ((ele.Subtype).charAt(0) === "8") {
                                                ele.groupName = "Welfare Associations";
                                            } else {
                                                ele.groupName = "Trade Unions";
                                            }
                                        })
                                    }
                                    oModel.setData(oData.results);
                                    that.getView().setModel(oModel, "UnionListModel");
                                },
                                error: function (oError) {

                                }

                            });
                            var oModel = new JSONModel();

                            //Adding union subscription yes/No Property
                            if (oData.HeaderToItem.results.length > 0) {
                                oData.HeaderToItem.results.forEach(function (ele) {
                                    ele.unionSub = "Y";
                                });
                            }
                            oModel.setData(oData);
                            that.getView().setModel(oModel, "UnionHeaderModel");
                            //Check History section
                            that.getView().byId("ObjectPageLayout").fireNavigate();
                        }
                    },
                    error: function (oError) {
                        that._fnHide();
                        var oHModel = new JSONModel();
                        oHModel.setData([]);
                        that.getView().setModel(oHModel, "HistoryModel");
                        var oMes = "Something went wrong while fecting the Data,Please try again";
                        var oModel = new JSONModel();
                        that.getView().setModel(oModel, "UnionHeaderModel");
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        MessageBox.error(oMes);

                    }
                });
            },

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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("UnionGlobalModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + OTPPernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("UnionGlobalModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + OTPPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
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
                    that._fnAPICall("", "");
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


            _fnValidateError: function () {
                var that = this,
                    oFlag = true,
                    oMes = "",
                    oModel = this.getView().getModel("UnionHeaderModel"),
                    oTableData = oModel.getProperty("/HeaderToItem/results");
                if (this.getView().byId("idMonthYear").getDateValue() === null || this.getView().byId("idMonthYear").getValue() === "") {
                    oMes = oMes + "Select Month-Year is Mandatory" + "\n";
                }
                if (this.getView().byId("reasonId").getValue() === "") {
                    oMes = oMes + "Reason is Mandatory" + "\n";
                }
                oTableData.forEach(function (ele) {
                    if (ele.unionSub === "N" && ele.Subtype !== "") {
                        oFlag = false;
                    }
                });

                if (oFlag) {
                    oMes = oMes + "Union List is Mandatory" + "\n";
                }

                if (this.getView().byId("UploadCollection").getItems().length <= 0) {
                    oMes = oMes + "Please upload the attachment";
                }
                return oMes;
            },

            onPressSubmit: function (oEvt) {
                try {
                    this._fnBusy();
                    var that = this, oArray = [],
                        oModel = this.getView().getModel("UnionHeaderModel"),
                        sOtherPernr,
                        oValid = this._fnValidateError();
                    if (oValid !== "") {
                        that._fnHide();
                        MessageBox.error(oValid);
                        return false;
                    }

                    //Req Id
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);
                    // if (sOthersPerrn !== "") { //otherPernr
                    //     sReqId = "UNI" + oDatTime + sOthersPerrn;
                    //     oSubscriptionHeadData.PfNo = sOthersPerrn;
                    // } else { //pernr
                    //     sReqId = "UNI" + oDatTime + sPernr;
                    //     oSubscriptionHeadData.PfNo = sPernr;
                    // }
                    var sReqId = "UNI" + oDatTime + oModel.getProperty("/PfNo");


                    var oTableData = JSON.parse(JSON.stringify(oModel.getProperty("/HeaderToItem/results")));
                    oTableData.forEach(function (ele) {
                        if (ele.unionSub === "N") {
                            delete ele.unionSub;
                            oArray.push(ele);
                        }
                    });
                    if (oArray.length <= 0) {
                        MessageBox.error("Union Subscription is not added to submit");
                        return false;
                    }
                    var oPayload = JSON.parse(JSON.stringify(oModel.getData()));
                    oPayload.RequestId = sReqId;
                    oPayload.Requestdate = this.getView().getModel("date").getProperty("/myDate");
                    oPayload.ReqReason = this.getView().byId("reasonId").getValue();
                    oPayload.Amount = oArray[0].Amount;
                    oPayload.HeaderToItem.results = oArray;
                    oPayload.HeaderToItem.results = oPayload.HeaderToItem.results.map((row) => {
                        if (row.Wagetype == "8811" || row.Wagetype == "9911") {
                            row.Amount = '0.01';
                        }
                        return row;
                    });
                    this._oDataModel.create("/UnionHeaderSet", oPayload, {
                        success: function (oData) {
                            that._fnHide();
                            MessageToast.show("Uploading Attachment");
                            that._uploadAttachments(sReqId, oModel.getProperty("/PfNo"));

                        },
                        error: function (oError) {
                            var oMes = "Something went wrong while submiting the Data,Please try again";
                            that._fnHide();
                            if (!!oError.response) {
                                if (!!oError.response.body) {
                                    oMes = JSON.parse(oError.response.body).error.message.value;
                                }
                            }
                            if (!!oError.responseText) {
                                oMes = JSON.parse(oError.responseText).error.message.value;
                            }
                            MessageBox.error(oMes);
                        }

                    });
                } catch (e) {
                    that._fnHide();
                }

            },

            onLinkPress: function () {
                var oModel = that.getView().getModel("UnionHeaderModel"),
                    opdfViewer = new sap.m.PDFViewer(),
                    oPernr = oModel.getData().PfNo,
                    // sServiceURL=that.getView().getModel().sServiceURL,
                    uri = "/sap/opu/odata/sap/Zpy_gw_union_subs_srv/AttachmentSet(RequestId='',Pernr='" + oPernr + "',FileName='')/$value";
                opdfViewer.setSource(uri);
                opdfViewer.setTitle("Declaration Form");
                opdfViewer.open();
                // window.open(uri);
            },

            /*************************Upload Collection*********************************************** */
            onBeforeUploadStarts: function (oEvent) {
                var sPernr;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                    // sPernr = "23651";
                } else {
                    // sPernr = "21399";
                    // sPernr = "16415";

                }
                var oDate = new Date(),
                    oYear = (oDate.getFullYear()).toString(),
                    oMonth = (oDate.getMonth() + 1).toString(),
                    oDay = (oDate.getDate()).toString(),
                    oHours = (oDate.getHours()).toString(),
                    oMinutes = (oDate.getMinutes()).toString(),
                    oSeconds = (oDate.getSeconds()).toString();
                if (oMonth.length === 1) {
                    oMonth = "0" + oMonth;
                }
                if (oDay.length === 1) {
                    oDay = "0" + oDay;
                }

                if (oHours.length === 1) {
                    oHours = "0" + oHours;
                }
                if (oMinutes.length === 1) {
                    oMinutes = "0" + oMinutes;
                }
                if (oSeconds.length === 1) {
                    oSeconds = "0" + oSeconds;
                }
                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this._oDataModel.getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");

                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    value: "US" + oYear + oMonth + oDay + oHours + oMinutes + oSeconds + sPernr + "|" + sPernr + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },

            _uploadAttachments: function (sReqID, sPernr) {
                var that = this,
                    oFlag = 0,
                    sID = this.getView().byId("UploadCollection");
                //sID.setUploadUrl();
                this._fnBusy();

                sID.attachUploadComplete(function (data) {
                    that._fnHide();
                    oFlag++;
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            MessageBox.success("Your request " + sReqID + " is successfully updated without attachment");
                        } else {
                            MessageBox.success("Your request " + sReqID + " is successfully updated  with attachment", {
                                actions: [MessageBox.Action.OK],
                                emphasizedAction: MessageBox.Action.OK,
                                onClose: function (sAction) {
                                    that._fnAPICall("", sPernr);
                                }
                            });
                        }
                    }
                    that.getView().byId("UploadCollection").removeAllItems();
                    data.destroy();
                    // that.getView().byId("idMonthYear").setDateValue(null);
                    that.getView().byId("reasonId").setValue("");
                    // that.getView().byId("idMonthYear").setValueState("None");
                });

                sID.upload();
            }
        });
    });