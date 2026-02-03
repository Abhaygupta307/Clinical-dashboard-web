"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  faCalendar,
  faClock,
  faUser 
} from "@fortawesome/free-regular-svg-icons"

import {
  faLocationDot,
  faFilePdf,
  faDownload
} from "@fortawesome/free-solid-svg-icons"

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "../ui/button"
export function TabsDemo() {

  return (

    <div className="w-full flex justify-center">

      <div className="w-full max-w-[1800px]">
        <Tabs defaultValue="Notes" className="w-full">

          <div className="grid grid-cols-[1350px_350px] gap-6">

            <div className="w-full max-w-[1350px] flex flex-col gap-4">
              <h1>Patient info</h1>
              <Card className="p-5">
                <div className="flex w-full justify-between items-center">

                  <div >
                    <h3>Notes</h3>
                  </div>

                  <div>





                    <Select>
                      <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Clinical Selection" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup >
                          {/* <SelectLabel>Clinical Selection</SelectLabel> */}
                          <SelectItem value="apple">less than 3 months</SelectItem>
                          <SelectItem value="banana">more than 3 months</SelectItem>
                          <SelectItem value="blueberry">more than 6 months</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>



                <TabsContent value="Notes" className=" space-y-4">


                  <Accordion type="single" collapsible className="w-full max-w-[1320px] mx-auto">
                    <AccordionItem value="visit-notes">
                      <AccordionTrigger>
                        <div className="flex flex-col gap-1">
                          <div className="flex gap-3">
                            Visit Notes <span className="text-blue-600 bg-blue-100 flex justify-center items-center rounded-xl h-6 w-14"> 2 New</span>
                          </div>
                          <div>
                            <p className="text-gray-500">
                              Documents items related to a visit.
                            </p>
                          </div>
                        </div>


                      </AccordionTrigger>
                      <AccordionContent>

                        <Card>
                          <CardHeader>
                            {/* <CardTitle className="text-lg">Past activities</CardTitle> */}
                          </CardHeader>

                          <CardContent className=" flex flex-col gap-5">
                            <div className="flex gap-6">
                              <div className="flex flex-col items-center gap-3">
                                08/02/2025
                                <FontAwesomeIcon icon={faCalendar} className="h-5 text-blue-400" />
                              </div>

                              <Card className="w-full">
                                <CardContent className="pt-6">

                                  <div className="grid grid-cols-4 gap-8 max-w-[1100px]">
                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} />Appointment type</p>
                                      <p className="text-black font-semibold">Annual Visit</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faClock} />Appointment time</p>
                                      <p className="font-semibold ">12:00 - 13:00</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faLocationDot} />Appointment Modality</p>
                                      <p className="font-semibold ">In Person</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faUser} />Assigned Resource</p>
                                      <p className="font-semibold">PacWest NP 5 Philip Simors</p>
                                    </div>
                                  </div>

                                  <Accordion type="single" collapsible className="mt-6 max-w-[1100px]">
                                    <AccordionItem value="docs">
                                      <AccordionTrigger>1 Document</AccordionTrigger>
                                      <AccordionContent>
                                        {/* No document uploaded for this appointment. */}

                                        <Card>
                                          <CardContent >
                                            <div className="flex justify-between items-center pt-5 ">
                                              <p className="text-lg">
                                                <FontAwesomeIcon icon={faFilePdf} className="mr-2 text-red-600" />
                                                EC02000_ec008TRE09.pdf
                                              </p>
                                              <Button className="text-blue-500 bg-white text-lg"><FontAwesomeIcon icon={faDownload}/> Download File</Button>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      </AccordionContent>
                                    </AccordionItem>
                                  </Accordion>

                                </CardContent>
                              </Card>
                            </div>

                            <div className="flex gap-6">
                              <div className="flex flex-col items-center gap-3">
                                20/01/2025
                                <FontAwesomeIcon icon={faCalendar} className="h-5 text-blue-400" />
                              </div>

                              <Card className="w-full">
                                <CardContent className="pt-6">

                                  <div className="grid grid-cols-4 gap-8 max-w-[1100px]">
                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} />Appointment type</p>
                                      <p className="font-semibold ">Follow-up visit</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faClock} />Appointment time</p>
                                      <p className="font-semibold ">12:00 - 13:00</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faLocationDot} />Appointment Modality</p>
                                      <p className="font-semibold ">In Person</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faUser} />Assigned Resource</p>
                                      <p className="font-semibold">PacWest NP 5 Philip Simors</p>
                                    </div>
                                  </div>

                                  <Accordion type="single" collapsible className="mt-6 max-w-[1100px]">
                                    <AccordionItem value="docs">
                                      <AccordionTrigger>No document found</AccordionTrigger>
                                      <AccordionContent>
                                        No document uploaded for this appointment.
                                      </AccordionContent>
                                    </AccordionItem>
                                  </Accordion>

                                </CardContent>
                              </Card>
                            </div>
                          </CardContent>
                        </Card>

                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>







                  <Accordion type="single" collapsible className="w-full max-w-[1320px] mx-auto">
                    <AccordionItem value="other-notes">
                      <AccordionTrigger>
                        <div className="flex flex-col gap-1">
                          <div className="flex gap-3">
                            Other Notes <span className="text-blue-600 bg-blue-100 flex justify-center items-center rounded-xl h-6 w-14"> 2 New</span>
                          </div>
                          <div>
                            <p className="text-gray-500">
                              Clinical notes not assosciated with a visit.
                            </p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>

                        <Card>
                          <CardHeader>
                            {/* <CardTitle className="text-lg">Upcoming Appointments</CardTitle> */}
                          </CardHeader>

                          <CardContent className="flex flex-col gap-5">
                            <div className="flex gap-6">

                              <div className="flex flex-col items-center gap-3">
                                08/01/2025
                                <FontAwesomeIcon icon={faCalendar} className="h-5 text-blue-400" />
                              </div>

                              <Card className="w-full">
                                <CardContent className="pt-6">
                                  <div className="grid grid-cols-3  max-w-[1100px]">

                                    {/* <div className="flex flex-col  gap-2">
                                      <span className=" px-2 py-1 rounded text-sm">
                                        Visit Type
                                      </span>
                                      <span className="font-bold">Follow-Up Visit</span>
                                    </div> */}

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} />Visit Type</p>
                                      <p className="font-semibold">Follow-Up Visit</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faClock} />Note Created Date</p>
                                      <p className="font-semibold">08/01/2025</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faUser} />Patient Name</p>
                                      <p className="font-semibold">Alice Smith</p>
                                    </div>

                                  </div>
                                </CardContent>
                              </Card>

                            </div>

                            <div className="flex gap-6">

                              <div className="flex flex-col items-center gap-3">
                                08/01/2025
                                <FontAwesomeIcon icon={faCalendar} className="h-5 text-blue-400" />
                              </div>

                              <Card className="w-full">
                                <CardContent className="pt-6">
                                  <div className="grid grid-cols-3  max-w-[1100px]">

                                    {/* <div className="flex flex-col  gap-2">
                                      <span className=" px-2 py-1 rounded text-sm">
                                        Visit Type
                                      </span>
                                      <span className="font-bold">Follow-Up Visit</span>
                                    </div> */}

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} />Visit Type</p>
                                      <p className="font-semibold">Follow-Up Visit</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faClock} />Note Created Date</p>
                                      <p className="font-semibold">08/01/2025</p>
                                    </div>

                                    <div>
                                      <p className="flex items-center gap-2"><FontAwesomeIcon icon={faUser} />Patient Name</p>
                                      <p className="font-semibold">Alice Smith</p>
                                    </div>

                                  </div>
                                </CardContent>
                              </Card>

                            </div>
                          </CardContent>
                        </Card>

                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>

                </TabsContent>
              </Card>
            </div>





            <TabsList className="flex flex-col items-start bg-[#fafafa] p-4 gap-3 h-fit rounded-lg w-[350px]">
              <p className="text-lg text-gray-500 px-3">On this page</p>

              <TabsTrigger
                value="Notes"
                className="w-full justify-start text-left px-4 py-2 rounded-lg
                hover:bg-gray-100 data-[state=active]:bg-gray-100 data-[state=active]:font-medium"
              >
                Notes
              </TabsTrigger>
            </TabsList>

          </div>
        </Tabs>
      </div>
    </div>
  )
}

export default TabsDemo
