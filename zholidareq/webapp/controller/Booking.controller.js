sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";

        var that, HotelMDL, sPernr, SuperUser, sOthersPernr, HotelId, RoomTypeMDL, BookingMDL, RoomListMDL, oModel, oServiceModel, TotalCount, baseAmt, cgst, sgst, igst, TotAmt, sReqId, excelContent, RoomID;

        return Controller.extend("zholidareq.controller.Booking", {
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
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })

                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('Booking').attachPatternMatched(this._onObjectMatched, this);
                sap.m.DatePicker.prototype.onAfterRendering = function (e) {
                    $('#' + e.srcControl.getId() + "-inner").prop('readonly', true);
                };
            },

            onPressBack: function () {
                this.getOwnerComponent().getRouter().navTo("Dashboard", {
                    Pernr: sPernr
                });

            },

            _onObjectMatched: function (oEvent) {
                that = this;

                HotelMDL = new JSONModel([]);
                that.getView().setModel(HotelMDL, "HotelMDL");

                RoomTypeMDL = new JSONModel([]);
                that.getView().setModel(RoomTypeMDL, "RoomTypeMDL");

                BookingMDL = new JSONModel([]);
                that.getView().setModel(BookingMDL, "BookingMDL");

                RoomListMDL = new JSONModel([]);
                that.getView().setModel(RoomListMDL, "RoomListMDL");

                var CalMDL = new JSONModel([]);
                that.getView().setModel(CalMDL, "CalMDL");

                var obj = {
                    "Attachments": []
                };
                oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                sPernr = oEvent.getParameter('arguments').Pernr;
                HotelId = oEvent.getParameter('arguments').HotelId;
                SuperUser = oEvent.getParameter('arguments').SuperUser;
                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);


                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HotelSet(HotelId='" + HotelId + "')", {
                    success: (that._fGetHotelDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

                TotalCount = 0;

                that.getRequesterDetails();

                if (sap.ui.Device.system.phone) {
                    that.getView().byId("idPhone").setVisible(true);
                    that.getView().byId("idDes").setVisible(false);
                } else {
                    that.getView().byId("idDes").setVisible(true);
                }

            },

            getRequesterDetails: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                // Header read call
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetRequesterSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetRequesterSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                BookingMDL.oData.RequesterName = oData.Name;
            },

            _fGetHotelDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("HotelMDL").setData(oData);

                if (SuperUser == "true") {
                    that.getRoomType();
                }
                else {
                    that.setBookingStartDate();
                    that.getRoomType();
                }
            },

            setBookingStartDate: function () {
                var numberOfDaysToAdd = Number(that.getView().getModel("HotelMDL").getProperty("/BookingDurationLimit"));
                var today = new Date();
                var max = new Date();
                max.setDate(max.getDate() + numberOfDaysToAdd);
                that.getView().getModel("BookingMDL").setProperty("/minDateCheckIn", today);
                that.getView().getModel("BookingMDL").setProperty("/maxDateCheckIn", max);
            },

            // Desktop device handling
            onchangeCheckIn: function (oEvent) {
                // var checkindate = that.getView().byId("idCheckIn").getDateValue();
                // var date = that.getView().byId("idCheckIn").getDateValue();
                var maxdays = Number(that.getView().getModel("HotelMDL").getProperty("/MaxDuration"));
                var mindate = new Date(that.getView().byId("idCheckIn").getDateValue());
                var maxdate = new Date(that.getView().byId("idCheckIn").getDateValue());

                mindate.setDate(mindate.getDate() + 1);
                maxdate.setDate(maxdate.getDate() + maxdays);
                that.getView().getModel("BookingMDL").setProperty("/minDateCheckOut", mindate);
                if (SuperUser == "true") {
                }
                else {
                    that.getView().getModel("BookingMDL").setProperty("/maxDateCheckOut", maxdate);
                }
                if (that.getView().byId("idCheckIn").getDateValue() > that.getView().byId("idCheckOut").getDateValue()) {
                    that.getView().byId("idCheckOut").setValue("");
                }

                that.getView().byId("idCheckOut").setValue("");
                that.getView().byId("idRoomInfo").setVisible(false);
                that.getView().byId("idDependants").setVisible(false);
                // that.getView().byId("idSubmit").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                that.getView().byId("UploadCollection").setVisible(false);
            },

            onchangeCheckOut: function () {
                that.getView().byId("idRoomInfo").setVisible(false);
                that.getView().byId("idDependants").setVisible(false);
                // that.getView().byId("idSubmit").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                that.getView().byId("UploadCollection").setVisible(false);
            },

            // Mobile device handling 
            onchangeCheckIn1: function (oEvent) {
                var maxdays = Number(that.getView().getModel("HotelMDL").getProperty("/MaxDuration"));
                var mindate = new Date(that.getView().byId("idCheckIn1").getDateValue());
                var maxdate = new Date(that.getView().byId("idCheckIn1").getDateValue());
                mindate.setDate(mindate.getDate() + 1);
                maxdate.setDate(maxdate.getDate() + maxdays);
                that.getView().getModel("BookingMDL").setProperty("/minDateCheckOut", mindate);
                if (SuperUser == "true") {
                }
                else {
                    that.getView().getModel("BookingMDL").setProperty("/maxDateCheckOut", maxdate);
                }

                if (that.getView().byId("idCheckIn1").getDateValue() > that.getView().byId("idCheckOut1").getDateValue()) {
                    that.getView().byId("idCheckOut1").setValue("");
                }
                that.getView().byId("idCheckOut1").setValue("");
                that.getView().byId("idRoomInfo").setVisible(false);
                that.getView().byId("idDependants").setVisible(false);
                // that.getView().byId("idSubmit").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                that.getView().byId("UploadCollection").setVisible(false);
            },

            onchangeCheckOut1: function () {
                that.getView().byId("idRoomInfo").setVisible(false);
                that.getView().byId("idDependants").setVisible(false);
                // that.getView().byId("idSubmit").setVisible(false);
                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                that.getView().byId("UploadCollection").setVisible(false);
            },

            getRoomType: function () {
                // room  type call
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "RoomType"));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetRoomTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetRoomTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RoomTypeMDL").setData(oData.results);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            if (sMsg === "CheckIn and CheckOut dates are mandatory fields") {
                                that.getView().getModel("RoomListMDL").setData([]);
                            }
                            // that.getView().byId("idSubmit").setEnabled(true);
                            that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                        }
                    }
                });
            },

            onPressSearch: function () {

                var StartDate = that.getView().getModel("BookingMDL").getProperty("/StartDate");
                var EndDate = that.getView().getModel("BookingMDL").getProperty("/EndDate");
                var RoomType = that.getView().getModel("BookingMDL").getProperty("/RoomType");

                if (RoomType === undefined) {
                    RoomType = "";
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("HotelId", sap.ui.model.FilterOperator.EQ, HotelId));
                aFilters.push(new sap.ui.model.Filter("CheckinDate", sap.ui.model.FilterOperator.EQ, StartDate));
                aFilters.push(new sap.ui.model.Filter("CheckoutDate", sap.ui.model.FilterOperator.EQ, EndDate));
                aFilters.push(new sap.ui.model.Filter("RoomType", sap.ui.model.FilterOperator.EQ, RoomType));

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

            onSelRow: function (oEvent) {
                var index = oEvent.getParameter('rowIndex');
                var Availability = oEvent.mParameters.rowContext.oModel.oData[index].RoomStatus;
                RoomID = oEvent.mParameters.rowContext.oModel.oData[index].RoomId;
                that._fnBlockedDays(RoomID);
                if (Availability == "NOT AVAILABLE") {
                    sap.m.MessageBox.warning("Selected room is unavailable. If you wish to apply, then your application will be added in waiting list for the selected dates")
                }
                that.getView().byId("idRoomInfo").setVisible(true);
                BookingMDL.oData.RoomId = oEvent.mParameters.rowContext.oModel.oData[index].RoomId;
                BookingMDL.oData.RoomType = oEvent.mParameters.rowContext.oModel.oData[index].RoomType;
                BookingMDL.oData.RoomOccupantsLimit = oEvent.mParameters.rowContext.oModel.oData[index].RoomOccupantsLimit;
                BookingMDL.oData.RoomCarpetarea = oEvent.mParameters.rowContext.oModel.oData[index].RoomCarpetArea;
                BookingMDL.oData.Amenity1 = oEvent.mParameters.rowContext.oModel.oData[index].Amenity1;
                BookingMDL.oData.Amenity2 = oEvent.mParameters.rowContext.oModel.oData[index].Amenity2;
                BookingMDL.oData.Amenity3 = oEvent.mParameters.rowContext.oModel.oData[index].Amenity3;
                BookingMDL.oData.CompliFood = oEvent.mParameters.rowContext.oModel.oData[index].CompliFood;
                BookingMDL.oData.Wifi = oEvent.mParameters.rowContext.oModel.oData[index].Wif;
                baseAmt = parseFloat(oEvent.mParameters.rowContext.oModel.oData[index].BaseAmount).toFixed(2);
                cgst = oEvent.mParameters.rowContext.oModel.oData[index].Cgst;
                sgst = oEvent.mParameters.rowContext.oModel.oData[index].Sgst;
                igst = oEvent.mParameters.rowContext.oModel.oData[index].Igst;
                that.getView().getModel("BookingMDL").refresh();
                that.getTotalAmount();
                that.refresh();
                that.getView().byId("idDependants").setVisible(true);
                if (SuperUser == "true") {
                    that.getAllDependants();
                }
                else {
                    that.getDependants();
                }
                // that.getView().byId("idSubmit").setVisible(true);
                that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                that.getView().byId("UploadCollection").setVisible(true);
                // } else {
                //     that.getView().byId("idRoomInfo").setVisible(false);
                //     that.getView().byId("idDependants").setVisible(false);
                //     that.getView().byId("idSubmit").setVisible(false);
                //     that.getView().byId("UploadCollection").setVisible(false);
                // }
            },

            _fnBlockedDays: function (RoomID) {
                var cFilters = [];
                cFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "BookingDates"));
                cFilters.push(new sap.ui.model.Filter("RoomId", sap.ui.model.FilterOperator.EQ, RoomID));
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read("/ValueHelpSet", {
                    filters: cFilters,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("CalMDL").setData(oData);

                    },
                    error: (that._fBackEndInvocationError)
                });

            },

            getTotalAmount: function () {
                var startDate = BookingMDL.oData.StartDate;
                var endDate = BookingMDL.oData.EndDate;
                var diff = Math.abs(startDate.getTime() - endDate.getTime());
                var diffD = Math.ceil(diff / (1000 * 60 * 60 * 24));
                // TotAmt = (Number(baseAmt) * diffD) + Number(cgst) + Number(sgst) + Number(igst);
                var TotalAmt1 = (Number(baseAmt) + Number(cgst) + Number(sgst) + Number(igst));
                TotAmt = TotalAmt1 * diffD;
                BookingMDL.oData.TotalAmount = parseFloat(TotAmt).toFixed(2);
                that.getView().getModel("BookingMDL").refresh();
            },

            getAllDependants: function () {
                that.getView().byId("idD1").setVisible(true);
                that.getView().byId("id1").setVisible(true);
                that.getView().byId("idD2").setVisible(true);
                that.getView().byId("id2").setVisible(true);
                that.getView().byId("idD3").setVisible(true);
                that.getView().byId("id3").setVisible(true);
                that.getView().byId("idD4").setVisible(true);
                that.getView().byId("id4").setVisible(true);
                that.getView().byId("idD5").setVisible(true);
                that.getView().byId("id5").setVisible(true);
                that.getView().byId("idD6").setVisible(true);
                that.getView().byId("id6").setVisible(true)
                that.getView().byId("idD7").setVisible(true);
                that.getView().byId("id7").setVisible(true);
                that.getView().byId("idD8").setVisible(true);
                that.getView().byId("id8").setVisible(true);
                that.getView().byId("idD9").setVisible(true);
                that.getView().byId("id9").setVisible(true);
            },

            getDependants: function () {
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 0) {
                    that.getView().byId("idDependants").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 1) {
                    sap.m.MessageBox.information("No Dependants allowed");
                    that.getView().byId("idDependants").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 2) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(false);
                    that.getView().byId("id2").setVisible(false);
                    that.getView().byId("idD3").setVisible(false);
                    that.getView().byId("id3").setVisible(false);
                    that.getView().byId("idD4").setVisible(false);
                    that.getView().byId("id4").setVisible(false);
                    that.getView().byId("idD5").setVisible(false);
                    that.getView().byId("id5").setVisible(false);
                    that.getView().byId("idD6").setVisible(false);
                    that.getView().byId("id6").setVisible(false);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 3) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(false);
                    that.getView().byId("id3").setVisible(false);
                    that.getView().byId("idD4").setVisible(false);
                    that.getView().byId("id4").setVisible(false);
                    that.getView().byId("idD5").setVisible(false);
                    that.getView().byId("id5").setVisible(false);
                    that.getView().byId("idD6").setVisible(false);
                    that.getView().byId("id6").setVisible(false);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 4) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(false);
                    that.getView().byId("id4").setVisible(false);
                    that.getView().byId("idD5").setVisible(false);
                    that.getView().byId("id5").setVisible(false);
                    that.getView().byId("idD6").setVisible(false);
                    that.getView().byId("id6").setVisible(false);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 5) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(false);
                    that.getView().byId("id5").setVisible(false);
                    that.getView().byId("idD6").setVisible(false);
                    that.getView().byId("id6").setVisible(false);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 6) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(false);
                    that.getView().byId("id6").setVisible(false);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 7) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(true);
                    that.getView().byId("id6").setVisible(true);
                    that.getView().byId("idD7").setVisible(false);
                    that.getView().byId("id7").setVisible(false);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 8) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(true);
                    that.getView().byId("id6").setVisible(true)
                    that.getView().byId("idD7").setVisible(true);
                    that.getView().byId("id7").setVisible(true);
                    that.getView().byId("idD8").setVisible(false);
                    that.getView().byId("id8").setVisible(false);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 9) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(true);
                    that.getView().byId("id6").setVisible(true)
                    that.getView().byId("idD7").setVisible(true);
                    that.getView().byId("id7").setVisible(true);
                    that.getView().byId("idD8").setVisible(true);
                    that.getView().byId("id8").setVisible(true);
                    that.getView().byId("idD9").setVisible(false);
                    that.getView().byId("id9").setVisible(false);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) == 10) {
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(true);
                    that.getView().byId("id6").setVisible(true)
                    that.getView().byId("idD7").setVisible(true);
                    that.getView().byId("id7").setVisible(true);
                    that.getView().byId("idD8").setVisible(true);
                    that.getView().byId("id8").setVisible(true);
                    that.getView().byId("idD9").setVisible(true);
                    that.getView().byId("id9").setVisible(true);
                }
                if (Number(BookingMDL.oData.RoomOccupantsLimit) > 10) {
                    sap.m.MessageBox.information("More than 10 persons not allowed including Requester");
                    that.getView().byId("idD1").setVisible(true);
                    that.getView().byId("id1").setVisible(true);
                    that.getView().byId("idD2").setVisible(true);
                    that.getView().byId("id2").setVisible(true);
                    that.getView().byId("idD3").setVisible(true);
                    that.getView().byId("id3").setVisible(true);
                    that.getView().byId("idD4").setVisible(true);
                    that.getView().byId("id4").setVisible(true);
                    that.getView().byId("idD5").setVisible(true);
                    that.getView().byId("id5").setVisible(true);
                    that.getView().byId("idD6").setVisible(true);
                    that.getView().byId("id6").setVisible(true)
                    that.getView().byId("idD7").setVisible(true);
                    that.getView().byId("id7").setVisible(true);
                    that.getView().byId("idD8").setVisible(true);
                    that.getView().byId("id8").setVisible(true);
                    that.getView().byId("idD9").setVisible(true);
                    that.getView().byId("id9").setVisible(true);
                }
            },

            refresh: function () {
                that.getView().byId("id1").setValue("");
                that.getView().byId("id2").setValue("");
                that.getView().byId("id3").setValue("");
                that.getView().byId("id4").setValue("");
                that.getView().byId("id5").setValue("");
                that.getView().byId("id6").setValue("");
                that.getView().byId("id7").setValue("");
                that.getView().byId("id8").setValue("");
                that.getView().byId("id9").setValue("");
            },

            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

            },

            onFileDeleted: function (oEvent) {
                // MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                // MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            FileName: fname.toString(),
                            MimeType: ftype1.toString(),
                            Value: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            onattachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                window.open(obj.URI);
            },

            onDeleteFileItem: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                if (oModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oModel.oData.Attachment.results.length; i++) {
                        if (oModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.oData.Attachment.results.splice(i, 1);
                        }
                    }
                }
                oModel.refresh();
                oModel.updateBindings();
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            onPressSubmit: function () {
                that.getView().byId("idSubmit").setEnabled(false);
                var payload = {};

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPernr) { //otherPernr
                    sReqId = "HH" + oDatTime + sOthersPernr;
                } else { //pernr
                    sReqId = "HH" + oDatTime + sPernr;
                }

                //Header Data
                payload.TripId = sReqId;
                payload.RoomId = that.getView().getModel("BookingMDL").getProperty("/RoomId");
                payload.Pernr = sPernr;
                payload.HotelId = HotelId;
                payload.HotelName = this.getView().getModel("HotelMDL").getProperty("/HotelName");
                payload.HotelDistrict = this.getView().getModel("HotelMDL").getProperty("/HotelDistrict");
                payload.HotelAdd = this.getView().getModel("HotelMDL").getProperty("/HotelAddress");
                payload.HotelCity = this.getView().getModel("HotelMDL").getProperty("/HotelCity");
                payload.RoomCarpetarea = this.getView().getModel("BookingMDL").getProperty("/RoomCarpetarea");
                payload.HotelState = this.getView().getModel("HotelMDL").getProperty("/HotelState");
                payload.NoOfRoom = this.getView().getModel("HotelMDL").getProperty("/NoOfRoom");
                payload.TotalAmount = this.getView().getModel("BookingMDL").getProperty("/TotalAmount");
                payload.BaseAmount = baseAmt;
                payload.Cgst = cgst;
                payload.Sgst = sgst;
                payload.Igst = igst;
                payload.HownerGst = this.getView().getModel("HotelMDL").getProperty("/HownerGst");
                payload.HownerAdd = this.getView().getModel("HotelMDL").getProperty("/HownerAdd");
                payload.HownerMobno = this.getView().getModel("HotelMDL").getProperty("/HownerMobno");
                payload.HownerPhone = this.getView().getModel("HotelMDL").getProperty("/HownerPhone");
                payload.Parking = this.getView().getModel("HotelMDL").getProperty("/Parking");
                payload.SwimmingPool = this.getView().getModel("HotelMDL").getProperty("/SwimmingPool");
                payload.SportsArea = this.getView().getModel("HotelMDL").getProperty("/SportsArea");
                payload.Gym = this.getView().getModel("HotelMDL").getProperty("/Gym");
                payload.Cafeteria = this.getView().getModel("HotelMDL").getProperty("/Cafeteria");
                payload.Wifi = this.getView().getModel("BookingMDL").getProperty("/Wifi");
                payload.CompliFood = this.getView().getModel("BookingMDL").getProperty("/CompliFood");
                payload.RoomType = this.getView().getModel("BookingMDL").getProperty("/RoomType");
                payload.Amenity1 = this.getView().getModel("BookingMDL").getProperty("/Amenity1");
                payload.Amenity2 = this.getView().getModel("BookingMDL").getProperty("/Amenity2");
                payload.Amenity3 = this.getView().getModel("BookingMDL").getProperty("/Amenity3");
                payload.ReqStatus = "OPEN";
                payload.ReqDate = new Date();
                payload.CheckinDate = this.getView().getModel("BookingMDL").getProperty("/StartDate");
                payload.CheckoutDate = this.getView().getModel("BookingMDL").getProperty("/EndDate");
                payload.Dependent1 = this.getView().getModel("BookingMDL").getProperty("/Dependent1");
                payload.Dependent2 = this.getView().getModel("BookingMDL").getProperty("/Dependent2");
                payload.Dependent3 = this.getView().getModel("BookingMDL").getProperty("/Dependent3");
                payload.Dependent4 = this.getView().getModel("BookingMDL").getProperty("/Dependent4");
                payload.Dependent5 = this.getView().getModel("BookingMDL").getProperty("/Dependent5");
                payload.Dependent6 = this.getView().getModel("BookingMDL").getProperty("/Dependent6");
                payload.Dependent7 = this.getView().getModel("BookingMDL").getProperty("/Dependent7");
                payload.Dependent8 = this.getView().getModel("BookingMDL").getProperty("/Dependent8");
                payload.Dependent9 = this.getView().getModel("BookingMDL").getProperty("/Dependent9");
                payload.Dependent10 = "";
                payload.FeedbackRating = 0;
                payload.FeedbackComment = "";

                //Attachments
                var aFinalAttachArray = [];
                var oUploadCollection = this.getView().byId("UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;
                if (AttLength > 0) {
                    var oModel = this.getView().getModel("ProjectData");
                    var oModelData = oModel.getData();
                    var aAttachObj = {
                        TripId: sReqId,
                        FileType: "",
                        Pernr: sPernr,
                        FileName: oModelData.Attachments[0].FileName,
                        CreateDate: null,
                        CreateTime: null,
                        Value: oModelData.Attachments[0].Value,
                        MimeType: oModelData.Attachments[0].MimeType,
                        Uri: ""
                    };
                    aFinalAttachArray.push(aAttachObj);
                }
                payload.TripToAttachment = aFinalAttachArray;

                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/TripSet", payload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idSubmit").setEnabled(true);
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Dashboard");
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            }
        });
    });