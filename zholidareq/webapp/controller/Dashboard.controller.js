sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zholidareq/controller/BaseController",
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
    "zholidareq/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, mLibrary,MobileLibrary, SimpleForm, formatter) {
        "use strict";
        var ButtonType = mLibrary.ButtonType;
        var that, oDialog1, HeaderMDL, MonthYear, CityMDL, RoomListMDL, HolidayHomes, HotelListMDL, TripListMDL, UpcomingTripMDL, CompletedTripMDL, SuperUser, sPernr, sOthersPernr, HotelId;

        return BaseController.extend("zholidareq.controller.Dashboard", {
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
                                    text: "Cancel Request",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Cancel}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "View Request",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/View}",
                                    press: this.onPressView.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Downlaod Allotment Letter",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Download}",
                                    press: this.onPressDownload.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('Dashboard').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {

                that = this;

                this.getView().byId("ObjectPageLayout");

                HeaderMDL = new JSONModel([]);
                that.getView().setModel(HeaderMDL, "HeaderMDL");

                var CancelTripMDL = new JSONModel([]);
                that.getView().setModel(CancelTripMDL, "CancelTripMDL");

                CityMDL = new JSONModel([]);
                that.getView().setModel(CityMDL, "CityMDL");

                RoomListMDL = new JSONModel([]);
                that.getView().setModel(RoomListMDL, "RoomListMDL");

                HolidayHomes = new JSONModel([]);
                that.getView().setModel(HolidayHomes, "HolidayHomes");

                HotelListMDL = new JSONModel([]);
                that.getView().setModel(HotelListMDL, "HotelListMDL");

                TripListMDL = new JSONModel([]);
                that.getView().setModel(TripListMDL, "TripListMDL");

                var CalMDL = new JSONModel([]);
                that.getView().setModel(CalMDL, "CalMDL");

                UpcomingTripMDL = new JSONModel([]);
                that.getView().setModel(UpcomingTripMDL, "UpcomingTripMDL");

                CompletedTripMDL = new JSONModel([]);
                that.getView().setModel(CompletedTripMDL, "CompletedTripMDL");

                var date = new Date();
                var MinDate = new Date(date.getFullYear(), date.getMonth(), 1);
                that.getView().getModel("HolidayHomes").setProperty("/minDate", MinDate);

                that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                that.getView().getModel("oGlobalModel").setProperty("/View", false);
                that.getView().getModel("oGlobalModel").setProperty("/Download", false);

                // var MaxDate = new Date(date.getFullYear(), date.getMonth() + 3, 0);
                // that.getView().getModel("HolidayHomes").setProperty("/maxDate", MaxDate);

                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);

                 sPernr = "3046";
                // sPernr = "16987";
                // sPernr = "33343";
                // sPernr = "20150";
                // sPernr = "30255";

                sOthersPernr = "";

                // var oBackEndModel = that.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();

                // // Header read call
                // oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                //     success: (that._fGetHeaderSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                that.resetPageData();
            },


            _fGetLoginHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if (oData.Penx == "R" || (oData.Penx == "R") && (sap.ui.Device.system.phone) || (oData.Penx == "R") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Penx == "R") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                    that.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                }
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("HeaderMDL").setData(oData);
                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("HeaderMDL").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("HeaderMDL").setProperty("/Pernr", HeaderPF);

                    SuperUser = oData.IsSuperUser;

                    that.onReLoad();
                }
            },
            // OTP Validation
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
                        type: ButtonType.Accept,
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

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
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
                        type: ButtonType.Emphasized,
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
                                            if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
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
                    that.resetPageData();
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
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

            _fGetSwitchUserHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("HeaderMDL").setData(oData);
                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("HeaderMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("HeaderMDL").setProperty("/Pernr", HeaderPF);
                that.onReLoad();
            },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPernr = otherUser;
                    that.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    that.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    that.resetPageData();
                } else {
                    sap.m.MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPernr = "";
                    that.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    that.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    that.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                if (sOthersPernr) {
                    // Switch User
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();

                    // Header read call
                    oBackEndModel.read("/HeaderSet(Pernr='" + sOthersPernr + "')", {
                        success: (that._fGetSwitchUserHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                else {
                    // Login user
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();

                    // Header read call
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                        success: (that._fGetLoginHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            onChangeHotelName: function () {

                var HotelId = that.getView().byId("idHotelName").getSelectedKey();
                var StartDate = new Date();
                var EndDate = new Date() + 1;

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("HotelId", sap.ui.model.FilterOperator.EQ, HotelId));
                aFilters.push(new sap.ui.model.Filter("CheckinDate", sap.ui.model.FilterOperator.EQ, StartDate));
                aFilters.push(new sap.ui.model.Filter("CheckoutDate", sap.ui.model.FilterOperator.EQ, EndDate));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/RoomSet()", {
                    filters: aFilters,
                    success: (that._fGetRoomListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetRoomListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RoomListMDL").setData(oData.results);
            },

            onPressCheck: function (oEvent) {
                var Room = that.getView().getModel("HolidayHomes").getProperty("/Room");
                MonthYear = that.getView().getModel("HolidayHomes").getProperty("/MonthYear");
                var CheckIn = new Date();
                CheckIn.setDate(MonthYear.getFullYear(), MonthYear.getMonth(), '1');

                that.getView().getModel("HolidayHomes").setProperty("/InitialDate", CheckIn);
                var cFilters = [];
                cFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "BookingDates"));
                cFilters.push(new sap.ui.model.Filter("RoomId", sap.ui.model.FilterOperator.EQ, Room));
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/ValueHelpSet", {
                    filters: cFilters,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();

                        that.getView().getModel("CalMDL").setData(oData);
                        var oDate = new Date(MonthYear.getFullYear(), MonthYear.getMonth(), 1);
                        var sCalType = sap.ui.core.CalendarType.Gregorian;
                        var oUniversalDate = sap.ui.unified.calendar.CalendarUtils._createUniversalUTCDate(oDate, sCalType, false);
                        var oCalendar = that.getView().byId("idcalendar");
                        oCalendar.focusDate(oDate);

                        oCalendar.destroySpecialDates();

                        var aSpecialDates = [];

                        var dateTypeMap = {};

                        oData.results.forEach(function (entry) {
                            var startDate = new Date(entry.start);
                            var endDate = new Date(entry.end);

                            startDate.setHours(0, 0, 0, 0);
                            endDate.setHours(0, 0, 0, 0);

                            var currentDate = new Date(startDate);
                            var isFirst = true;

                            while (currentDate < endDate) {
                                var timeKey = currentDate.getTime();

                                if (isFirst) {
                                    dateTypeMap[timeKey] = {
                                        type: sap.ui.unified.CalendarDayType.Type03,
                                        tooltip: "Check-in"
                                    };
                                    isFirst = false;
                                } else {
                                    dateTypeMap[timeKey] = {
                                        type: sap.ui.unified.CalendarDayType.Type03,
                                        tooltip: "Booked"
                                    };
                                }

                                currentDate.setDate(currentDate.getDate() + 1);
                            }


                            var endKey = endDate.getTime();
                            if (!dateTypeMap[endKey]) {
                                dateTypeMap[endKey] = {
                                    type: sap.ui.unified.CalendarDayType.Type07,
                                    tooltip: "Check-out"
                                };
                            } else if (dateTypeMap[endKey].tooltip === "Check-in") {

                            } else {

                                dateTypeMap[endKey] = {
                                    type: sap.ui.unified.CalendarDayType.Type07,
                                    tooltip: "Check-out"
                                };
                            }
                        });


                        Object.keys(dateTypeMap).forEach(function (timeKey) {
                            var date = new Date(parseInt(timeKey));
                            var info = dateTypeMap[timeKey];

                            var dateRange = new sap.ui.unified.DateTypeRange({
                                startDate: date,
                                type: info.type,
                                tooltip: info.tooltip
                            });

                            aSpecialDates.push(dateRange);
                            oCalendar.addSpecialDate(dateRange);
                        });

                        // var oMessageText = that.byId("availabilityMessage");

                        // var iMonth = MonthYear.getMonth();
                        // var iYear = MonthYear.getFullYear();

                        // var bHasBookingInMonth = oData.results.some(function (entry) {
                        //     var startDate = new Date(entry.start);
                        //     var endDate = new Date(entry.end);
                        //     return (
                        //         (startDate.getMonth() === iMonth && startDate.getFullYear() === iYear) ||
                        //         (endDate.getMonth() === iMonth && endDate.getFullYear() === iYear)
                        //     );
                        // });

                        // if (bHasBookingInMonth) {
                        //     oMessageText.setText("The grayed-out dates are already booked. Please try to book other dates.");
                        //     oMessageText.setVisible(true);
                        // } else {
                        //     oMessageText.setVisible(false);
                        // }

                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;
                if (oTitle == "Dashboard") {
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
                if (oTitle == "Check Availability") {
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
                if (oTitle == "Our Holiday Homes") {
                    that.getHotelList();
                    that.getCity();
                    that.getView().getModel("HolidayHomes").setProperty("/City", "");
                    // that.getView().byId("idCancel").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    // that.getView().byId("idView").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
                if (oTitle == "List of Trip Requests") {
                    that.getTripList();
                    // that.getView().byId("idCancel").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    // that.getView().byId("idView").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                }
                if (oTitle == "Your Upcoming Trips") {
                    that.getUpcomingTrip();
                    // that.getView().byId("idCancel").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    // that.getView().byId("idView").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
                if (oTitle == "Trips Completed") {
                    that.getCompletedTrip();
                    // that.getView().byId("idCancel").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    // that.getView().byId("idView").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
            },

            onReLoad: function () {
                that.getHotelList();
                that.getCity();
                that.getTripList();
                that.getView().getModel("HolidayHomes").setProperty("/City", "");
            },

            getHotelList: function () {
                // Hotel list call
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HotelSet", {
                    success: (that._fGetHotelSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            getCity: function () {
                // Search City call
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "City"));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetCitySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetCitySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CityMDL").setData(oData.results);
            },

            onPressSearch: function (oEvt) {
                var city = that.getView().getModel("HolidayHomes").getProperty("/City");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("HotelCity", sap.ui.model.FilterOperator.EQ, city));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HotelSet()", {
                    filters: aFilters,
                    success: (that._fGetHotelSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetHotelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("HotelListMDL").setData(oData.results);
            },

            _fBackEndInvocationError: function (oError) {
    sap.ui.core.BusyIndicator.hide();

    var sMsg = "An unexpected error occurred";

    try {
        var oResponse = JSON.parse(oError.responseText);

        if (
            oResponse.error &&
            oResponse.error.innererror &&
            Array.isArray(oResponse.error.innererror.errordetails) &&
            oResponse.error.innererror.errordetails.length > 0
        ) {
            sMsg = oResponse.error.innererror.errordetails[0].message;
        } else if (
            oResponse.error &&
            oResponse.error.message
        ) {
            sMsg = oResponse.error.message.value || oResponse.error.message;
        }
    } catch (e) {
        sMsg = oError.responseText || sMsg;
    }

    sap.m.MessageBox.error(sMsg);
},

            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = oData.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },

            onPressBookNow: function (oEvent) {
                var table = oEvent.getSource().getBindingContext("HotelListMDL").getObject();
                HotelId = table.HotelId;
                var Pernr;

                if (sOthersPernr) {
                    Pernr = sOthersPernr;
                }
                else {
                    Pernr = sPernr;
                }
                var noOfAttempts = that.getView().getModel("HeaderMDL").getProperty("/RemainingAttempt");
                if (noOfAttempts <= 0) {
                    sap.m.MessageBox.error("You have exhausted the booking attempts")
                }
                else {
                    that.getOwnerComponent().getRouter().navTo("Booking", {
                        Pernr: Pernr,
                        HotelId: HotelId,
                        SuperUser: SuperUser
                    });
                }
            },

            getTripList: function () {
                var Pernr;
                if (sOthersPernr) {
                    var Pernr = sOthersPernr;
                }
                else {
                    Pernr = sPernr;
                }
                // that.getView().byId("idCancel").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                // that.getView().byId("idView").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/View", false);

                var oRows = that.getView().byId("idTripList").getRows();
                if (oRows.length > 0) {
                    oRows.forEach(function (ele) {
                        ele.getCells()[0].setSelected(false);
                    });
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/TripSet()", {
                    filters: aFilters,
                    success: (that._fGetTripListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetTripListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TripListMDL").setData(oData.results);
            },

            getUpcomingTrip: function () {
                var Pernr;
                if (sOthersPernr) {
                    var Pernr = sOthersPernr;
                }
                else {
                    Pernr = sPernr;
                }
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction("/UpcomingTrip", {
                    urlParameters: {
                        Pernr: Pernr
                    },
                    success: (that._fGetUpcomingTripSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetUpcomingTripSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("UpcomingTripMDL").setData(oData.results);
            },

            getCompletedTrip: function () {
                var Pernr;
                if (sOthersPernr) {
                    var Pernr = sOthersPernr;
                }
                else {
                    Pernr = sPernr;
                }
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction("/CompletedTrip", {
                    urlParameters: {
                        Pernr: Pernr
                    },
                    success: (that._fGetCompletedTripSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetCompletedTripSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CompletedTripMDL").setData(oData.results);

                // for (var i = 0; i < oData.results.length; i++) {
                //     if(oData.results[i].FeedbackRating == ""){
                //         that.getView().byId("idCompletedTrips").getItems()[i].getCells()[7].setEnabled(false);
                //     }
                // }
            },

            onFeedBack: function (oEvent) {
                var index = oEvent.getSource().getBindingContext("CompletedTripMDL").getPath()[1];
                var FeedBack = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].FeedbackRating;
                that.fRoomId = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].RoomId;
                that.fCheckinDate = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].CheckinDate;
                that.fCheckoutDate = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].CheckoutDate;
                that.fPernr = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].Pernr;
                that.fHotelName = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].HotelName;
                that.fTripId = oEvent.getSource().getModel("CompletedTripMDL").getData()[index].TripId;
                if (FeedBack == 0) {
                    if (!that._idOpenDialogFeedBack) {
                        that._idOpenDialogFeedBack = sap.ui.xmlfragment("Notification",
                            "zholidareq.Fragment.FeedBack", that);
                        that.getView().addDependent(that._idOpenDialogFeedBack);
                    }
                    that._idOpenDialogFeedBack.open();
                } else {
                    sap.m.MessageBox.information("Feedback is already submitted");
                }
            },

            onPressOK: function () {
                var oComments = sap.ui.core.Fragment.byId('Notification', 'idComments').getValue(),
                    oFeedBackRating = sap.ui.core.Fragment.byId('Notification', 'RI_M').getValue();
                var oBackEndModel = that.getOwnerComponent().getModel();
                var oPayload = {};
                oPayload.RoomId = that.fRoomId;
                oPayload.CheckinDate = that.fCheckinDate;
                oPayload.CheckoutDate = that.fCheckoutDate;
                oPayload.Pernr = that.fPernr;
                oPayload.HotelName = that.fHotelName;;
                oPayload.TripId = that.fTripId;;
                oPayload.FeedbackRating = oFeedBackRating;
                oPayload.FeedbackComment = oComments;

                sap.ui.core.BusyIndicator.show();
                oBackEndModel.create("/FeedbackSet", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        //sap.m.MessageBox.success("Feedback has been submitted successfully"); 
                        sap.m.MessageBox.success("Feedback has been submitted successfully", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getCompletedTrip();
                                }
                            }
                        });
                        sap.ui.core.Fragment.byId('Notification', 'RI_M').setValue(0);
                        sap.ui.core.Fragment.byId('Notification', 'idComments').setValue("");
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data, Please try again";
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
                that._idOpenDialogFeedBack.close();
            },

            OnPressCancel: function () {
                sap.ui.core.Fragment.byId('Notification', 'idComments').setValue('');
                sap.ui.core.Fragment.byId('Notification', 'idComments').setValue(null);
                that._idOpenDialogFeedBack.close();
            },

            onPress: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("TripListMDL").getObject();
                that.oTripId = Obj.TripId;
                if (Obj.ReqStatus != "CANCELLED" && Obj.ReqStatus != "REJECTED") {
                    // that.getView().byId("idCancel").setVisible(true);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", true);
                } else {
                    // that.getView().byId("idCancel").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                }

                if (Obj.ReqStatus === "OPEN") {
                    // that.getView().byId("idView").setVisible(true);
                    that.getView().getModel("oGlobalModel").setProperty("/View", true);
                }
                else {
                    // that.getView().byId("idView").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/View", false);
                }

                if (Obj.ReqStatus === "APPROVED") {
                    // that.getView().byId("idDownload").setVisible(true);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", true);

                }
                else {
                    // that.getView().byId("idDownload").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/Download", false);

                }

                that.getView().getModel("CancelTripMDL").setProperty("/", Obj);

            },

            onPressView: function () {
                var oTableData = that.getView().getModel("CancelTripMDL").getProperty("/");
                var Pernr = oTableData.Pernr,
                    HotelId = oTableData.HotelId,
                    TripId = oTableData.TripId;
                that.getOwnerComponent().getRouter().navTo("Rebooking", {
                    Pernr: Pernr,
                    HotelId: HotelId,
                    SuperUser: SuperUser,
                    TripId: TripId
                });
            },

            onPressCancel: function () {
                // that.getView().byId("idCancel").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                var oDisplaymsg = "Trip has been Cancelled";
                var oPayload = that.getView().getModel("CancelTripMDL").getProperty("/");
                var Tripid = oPayload.TripId;
                oPayload.ReqStatus = "CANCELLED";
                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel().update("/TripSet(TripId='" + Tripid + "')", oPayload, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        //that.onStartUpload();
                        sap.m.MessageBox.success(
                            oDisplaymsg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getTripList();
                                }
                            }
                        }
                        );
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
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
            },

            onPressDownload: function () {
                var type = 'ALLOTMENTLETTER';
                // var sServiceURL = this.getView().getModel("ApproverOdata").sServiceUrl;
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var url = sServiceURL + "/AttachmentSet(TripId='" + that.oTripId + "',FileType='" + type + "')/$value";
                var opdfViewer = new sap.m.PDFViewer();
                opdfViewer.setSource(url);
                opdfViewer.setTitle("ALLOTMENT LETTER");
                window.open(url);
            }
        });
    });
